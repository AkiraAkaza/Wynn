const assert = require('node:assert/strict');
const { test } = require('node:test');
const { PermissionsBitField } = require('discord.js');
const moderation = require('../src/services/temporaryModeration');

test('slash and prefix moderation commands share the durable 30-day scheduler', async (t) => {
  const calls = [];
  t.mock.method(moderation, 'getTemporaryModeration', () => ({
    async apply(guild, userId, options) {
      calls.push({ guildId: guild.id, userId, ...options });
      return true;
    },
  }));
  const target = { id: '222222222222222222', tag: 'Target' };
  const invoker = { id: '333333333333333333', tag: 'Mod' };
  const role = { id: '444444444444444444', position: 1 };
  const guild = {
    id: '555555555555555555',
    ownerId: invoker.id,
    members: { me: { permissions: new PermissionsBitField(['BanMembers', 'ManageRoles']), roles: { highest: { position: 100 } } } },
  };
  const invokerMember = { id: invoker.id, permissions: new PermissionsBitField(['BanMembers', 'ManageRoles']), roles: { highest: { position: 50 } } };
  const targetMember = { id: target.id, user: target, bannable: true, roles: { highest: { position: 0 }, cache: new Map() } };
  const client = { user: { id: '666666666666666666' } };
  const first = (value) => ({ first: () => value });
  const prefix = {
    client, guild, member: invokerMember, author: invoker,
    mentions: { users: first(target), members: first(targetMember), roles: first(role) },
    async reply() {},
  };
  const slash = () => ({
    client, guild, member: invokerMember, user: invoker,
    options: {
      getUser: () => target, getMember: () => targetMember, getRole: () => role,
      getString: (name) => name === 'duration' ? '30d' : null,
      getInteger: () => 1, getAttachment: () => null,
    },
    async deferReply() { this.deferred = true; },
    async editReply() {},
  });

  await require('../src/modules/text/moderation/tempban').execute(prefix, ['@target', '30d']);
  await require('../src/modules/interactions/moderation/subcommands/tempban').execute(slash());
  await require('../src/modules/text/moderation/temprole').execute(prefix, ['<@222222222222222222>', '<@&444444444444444444>', '30d']);
  await require('../src/modules/interactions/moderation/subcommands/temprole').execute(slash());

  assert.equal(calls.length, 4);
  assert.deepEqual(calls[0], calls[1]);
  assert.deepEqual(calls[2], calls[3]);
  assert.equal(calls[0].duration, 2_592_000_000);
  assert.equal(calls[2].duration, 2_592_000_000);
  assert.equal(calls[2].roleId, role.id);
});
