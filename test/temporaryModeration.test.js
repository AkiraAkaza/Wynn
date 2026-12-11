const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createTemporaryModeration } = require('../src/services/temporaryModeration');

const DAY = 86_400_000;
const unknownBan = () => Object.assign(new Error('Unknown Ban'), { code: 10026 });

function createFixture() {
  let now = 1_800_000_000_000;
  const jobs = new Map();
  const store = {
    listDue: (time) => [...jobs].filter(([, job]) => job.run_at <= time).map(([key]) => key),
    async withJob(key, callback) {
      return callback(jobs.get(key), job => jobs.set(key, { ...job }), () => jobs.delete(key));
    },
  };
  const newWorker = () => createTemporaryModeration(store, { now: () => now, log: { warn() {} } });
  const roles = new Map();
  const member = {
    roles: {
      cache: roles,
      add: async (id) => roles.set(id, true),
      remove: async (id) => roles.delete(id),
    },
  };
  const bans = new Map();
  const guild = {
    id: 'guild',
    available: true,
    bans: {
      async fetch({ user }) {
        if (!bans.has(user)) throw unknownBan();
        return bans.get(user);
      },
    },
    members: {
      fetch: async () => member,
      ban: async (id, options) => bans.set(id, options),
      unban: async (id) => bans.delete(id),
    },
  };
  const client = { isReady: () => true, guilds: { fetch: async () => guild } };
  return { start: now, advance: (ms) => { now += ms; }, store, jobs, newWorker, guild, client, bans, member, roles };
}

test('a 30-day ban expires at the stored deadline after a worker restart', async () => {
  const f = createFixture();
  await f.newWorker().apply(f.guild, 'user', { duration: 30 * DAY, reason: 'test', deleteMessageDays: 2 });
  assert.equal(f.bans.get('user').deleteMessageSeconds, 172_800);
  assert.equal(f.jobs.get('guild:user:ban').run_at, f.start + 30 * DAY);
  const restarted = f.newWorker();

  f.advance(30 * DAY - 1);
  await restarted.sweep(f.client);
  assert.equal(f.bans.has('user'), true);

  f.advance(1);
  await restarted.sweep(f.client);
  assert.equal(f.bans.size, 0);
  assert.equal(f.jobs.size, 0);
});

test('a temporary role survives a worker restart and retries a failed removal', async () => {
  const f = createFixture();
  await f.newWorker().apply(f.guild, 'user', { roleId: 'role', duration: DAY, reason: 'test' });
  const remove = f.member.roles.remove;
  f.member.roles.remove = async () => { throw new Error('Discord unavailable'); };
  const restarted = f.newWorker();
  f.advance(DAY);
  await restarted.sweep(f.client);
  assert.equal(f.roles.has('role'), true);
  assert.equal(f.jobs.size, 1);

  f.member.roles.remove = remove;
  f.advance(60_000);
  await restarted.sweep(f.client);
  assert.equal(f.roles.has('role'), false);
  assert.equal(f.jobs.size, 0);
});

test('expiry leaves a newer permanent ban in place', async () => {
  const f = createFixture();
  const worker = f.newWorker();
  await worker.apply(f.guild, 'user', { duration: DAY, reason: 'test' });
  f.bans.set('user', { reason: 'permanent ban' });
  assert.equal(await worker.apply(f.guild, 'user', { duration: DAY, reason: 'test' }), false);

  f.advance(DAY);
  await worker.sweep(f.client);
  assert.equal(f.bans.get('user').reason, 'permanent ban');
  assert.equal(f.jobs.size, 0);
});

test('extending a temporary ban keeps its original marker and replaces its deadline', async () => {
  const f = createFixture();
  const worker = f.newWorker();
  await worker.apply(f.guild, 'user', { duration: DAY, reason: 'initial' });
  const { reason } = f.bans.get('user');
  f.advance(DAY / 2);
  await worker.apply(f.guild, 'user', { duration: DAY, reason: 'extended' });
  f.advance(DAY / 2);
  await worker.sweep(f.client);
  assert.equal(f.bans.get('user').reason, reason);
  f.advance(DAY / 2);
  await worker.sweep(f.client);
  assert.equal(f.bans.has('user'), false);
});

test('a rejected Discord action removes the schedule and a failed save prevents any Discord action', async () => {
  const f = createFixture();
  const worker = f.newWorker();
  f.guild.members.ban = async () => { throw Object.assign(new Error('Forbidden'), { status: 403 }); };
  await assert.rejects(worker.apply(f.guild, 'user', { duration: DAY, reason: 'test' }), /Forbidden/);
  assert.equal(f.jobs.size, 0);

  f.guild.members.ban = async () => assert.fail('Discord should not be called');
  f.store.withJob = async (key, callback) => callback(undefined, async () => { throw new Error('Postgres offline'); });
  await assert.rejects(worker.apply(f.guild, 'user', { duration: DAY, reason: 'test' }), /Postgres offline/);
});
