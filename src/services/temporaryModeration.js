const { randomUUID } = require('node:crypto');

const POLL_MS = 5_000;
const RETRY_MS = 60_000;

function missingResource(error) {
  // Unknown guild, member, ban or role.
  return [10004, 10007, 10026, 10011].includes(Number(error.code));
}

async function fetchBan(guild, userId) {
  try {
    return await guild.bans.fetch({ user: userId, force: true });
  } catch (error) {
    if (Number(error.code) === 10026) return null;
    throw error;
  }
}

function createTemporaryModeration(store, { now = Date.now, log = console } = {}) {
  async function apply(guild, userId, { roleId = null, duration, reason, deleteMessageDays = 0 }) {
    const key = `${guild.id}:${userId}:${roleId || 'ban'}`;
    return store.withJob(key, async (previous, save, remove) => {
      let banMarker = null;
      let mutate;

      if (roleId) {
        const member = await guild.members.fetch({ user: userId, force: true });
        if (member.roles.cache.has(roleId)) return false;
        mutate = () => member.roles.add(roleId, reason);
      } else {
        const ban = await fetchBan(guild, userId);
        if (ban && (!previous?.ban_marker || !ban.reason?.startsWith(previous.ban_marker))) return false;
        banMarker = ban ? previous.ban_marker : `[Wynn tempban ${randomUUID()}]`;
        mutate = () => guild.members.ban(userId, {
          deleteMessageSeconds: deleteMessageDays * 86_400,
          reason: `${banMarker} ${reason}`.slice(0, 512),
        });
      }

      // Save first so a bot restart cannot leave a successful action without an expiry.
      await save({ guild_id: guild.id, user_id: userId, role_id: roleId, ban_marker: banMarker, run_at: now() + duration });
      // Extending a current Wynn ban only changes its expiry.
      if (banMarker && banMarker === previous?.ban_marker) return true;
      try {
        await mutate();
      } catch (error) {
        // A transport failure can occur after Discord applied the request.
        if (error.status >= 400 && error.status < 500 && error.status !== 429) {
          if (previous) await save(previous);
          else await remove();
        }
        throw error;
      }
      return true;
    });
  }

  async function sweep(client) {
    if (!client.isReady()) return;
    for (const key of await store.listDue(now())) {
      await store.withJob(key, async (job, save, remove) => {
        if (!job || Number(job.run_at) > now() || !client.isReady()) return;
        try {
          const guild = await client.guilds.fetch(job.guild_id);
          if (!guild.available) throw new Error('Guild temporarily unavailable');
          if (job.role_id) {
            const member = await guild.members.fetch({ user: job.user_id, force: true });
            if (member.roles.cache.has(job.role_id)) {
              await member.roles.remove(job.role_id, 'Temporary role expired');
            }
          } else {
            const ban = await fetchBan(guild, job.user_id);
            if (ban?.reason?.startsWith(job.ban_marker)) {
              await guild.members.unban(job.user_id, 'Tempban expired');
            }
          }
        } catch (error) {
          if (!missingResource(error)) {
            log.warn(`[temporary moderation] Could not expire ${key}:`, error.message);
            await save({ ...job, run_at: now() + RETRY_MS });
            return;
          }
        }
        await remove();
      });
    }
  }

  function start(client) {
    let active = null;
    const tick = () => {
      if (!active) {
        active = sweep(client)
          .catch(error => log.error('[temporary moderation] Worker failed:', error.message))
          .finally(() => { active = null; });
      }
    };
    const timer = setInterval(tick, POLL_MS);
    timer.unref();
    tick();
    return async () => {
      clearInterval(timer);
      await active;
    };
  }

  return { apply, sweep, start };
}

let service;
function getTemporaryModeration() {
  service ??= createTemporaryModeration(require('../database/temporaryModeration'));
  return service;
}

module.exports = { createTemporaryModeration, getTemporaryModeration };
