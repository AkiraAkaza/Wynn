const assert = require('node:assert/strict');
const { EventEmitter, once } = require('node:events');
const { Readable } = require('node:stream');
const { test } = require('node:test');
const { PermissionsBitField } = require('discord.js');

process.env.CLIENT_ID = 'wynn-test-client-id';
process.env.CLIENT_SECRET = 'wynn-test-client-secret';
const { createWebServer } = require('../src/web/server');

const guildId = '111111111111111111';
const channelId = '222222222222222222';
const userId = '333333333333333333';

async function request(web, url, { method = 'GET', headers = {}, body } = {}) {
  const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
  Object.assign(req, { url, method, headers, socket: {} });
  let response;
  const res = new EventEmitter();
  const values = {};
  res.getHeader = (name) => values[name.toLowerCase()];
  res.setHeader = (name, value) => { values[name.toLowerCase()] = value; };
  res.writeHead = (status, headers = {}) => {
    response = { status, headers: { ...values, ...Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value])) } };
  };
  res.end = (payload) => {
    if (payload && response.headers['content-type']?.includes('application/json')) response.data = JSON.parse(payload);
    res.emit('finish');
  };
  const done = once(res, 'finish');
  web.server.emit('request', req, res);
  await done;
  return response;
}

function cookie(response, prefix) {
  const values = [].concat(response.headers['set-cookie'] || []);
  return values.find(value => value.startsWith(prefix))?.split(';')[0];
}

async function login(web) {
  const start = await request(web, '/auth/login');
  const state = new URL(start.headers.location).searchParams.get('state');
  const callback = await request(web, `/auth/callback?code=test&state=${state}`, {
    headers: { cookie: cookie(start, 'wynn_oauth_state=') },
  });
  assert.equal(callback.headers.location, '/dashboard');
  return cookie(callback, 'wynn_sid=');
}

test('health is independent from readiness and reports which dependencies are down', async (t) => {
  let ready = false;
  let postgresUp = true;
  const web = createWebServer({ client: { isReady: () => ready }, checkPostgres: async () => {
    if (!postgresUp) throw new Error('private db error');
  } });
  t.after(() => web.stop());
  assert.equal((await request(web, '/api/health')).status, 200);
  const offline = await request(web, '/api/ready');
  assert.equal(offline.status, 503);
  assert.deepEqual(offline.data, { ok: false, discord: 'unavailable', postgres: 'ready' });

  ready = true;
  assert.equal((await request(web, '/api/ready')).status, 200);
  postgresUp = false;
  const unavailable = await request(web, '/api/ready');
  assert.equal(unavailable.status, 503);
  assert.deepEqual(unavailable.data, { ok: false, discord: 'ready', postgres: 'unavailable' });
});

test('the standalone showcase can be ready without bot dependencies', async (t) => {
  const web = createWebServer();
  t.after(() => web.stop());
  const response = await request(web, '/api/ready');
  assert.equal(response.status, 200);
  assert.deepEqual(response.data, { ok: true, discord: 'not_required', postgres: 'not_required' });
});

test('dashboard mutations require an OAuth session with permission for the target server', async (t) => {
  let oauthPermissions = '0';
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/oauth2/token')) return Response.json({ access_token: 'test-token', expires_in: 60 });
    if (url.endsWith('/users/@me/guilds')) return Response.json([{ id: guildId, name: 'Test', permissions: oauthPermissions }]);
    assert.ok(url.endsWith('/users/@me'));
    return Response.json({ id: userId, username: 'moderator' });
  });

  const sent = [];
  const bot = {};
  const sendPermissions = new PermissionsBitField(['ViewChannel', 'SendMessages']);
  let memberChannelPermissions = sendPermissions;
  let botChannelPermissions = sendPermissions;
  const channel = {
    type: 0, isSendable: () => true,
    permissionsFor: (member) => member === bot ? botChannelPermissions : memberChannelPermissions,
    send: async (payload) => {
      sent.push(payload);
      return { url: `https://discord.com/channels/${guildId}/${channelId}/123` };
    },
  };
  const guild = {
    id: guildId, available: true, name: 'Test', memberCount: 5, iconURL: () => null,
    channels: { cache: new Map([[channelId, channel]]) },
    members: { me: bot, fetch: async () => member },
  };
  const member = {
    guild, id: userId, user: { id: userId, username: 'moderator', displayAvatarURL: () => '' },
    permissions: new PermissionsBitField(['ManageGuild']),
  };
  const web = createWebServer({ client: { isReady: () => true, guilds: { cache: new Map([[guildId, guild]]) } } });
  t.after(() => web.stop());
  const preview = `/api/guilds/${guildId}/preview/welcome`;
  const update = `/api/guilds/${guildId}/settings/welcome`;
  const body = { channelId, message: 'Welcome {user.mention} to {server}!' };

  assert.equal((await request(web, update, { method: 'PUT' })).status, 401);
  assert.equal((await request(web, preview, { method: 'POST' })).status, 401);
  const denied = await login(web);
  assert.equal((await request(web, update, { method: 'PUT', headers: { cookie: denied } })).status, 403);
  assert.equal((await request(web, preview, { method: 'POST', headers: { cookie: denied } })).status, 403);

  oauthPermissions = '32';
  const headers = { cookie: await login(web), 'content-type': 'application/json' };
  assert.equal((await request(web, preview, { method: 'POST', headers: { ...headers, 'content-type': 'text/plain' }, body })).status, 415);
  member.permissions = new PermissionsBitField();
  assert.equal((await request(web, update, { method: 'PUT', headers, body })).status, 403);
  assert.equal((await request(web, preview, { method: 'POST', headers, body })).status, 403);
  member.permissions = new PermissionsBitField(['ManageGuild']);
  memberChannelPermissions = new PermissionsBitField('ViewChannel');
  assert.equal((await request(web, preview, { method: 'POST', headers, body })).status, 403);
  memberChannelPermissions = sendPermissions;
  botChannelPermissions = new PermissionsBitField('ViewChannel');
  assert.equal((await request(web, preview, { method: 'POST', headers, body })).status, 403);
  botChannelPermissions = sendPermissions;

  const allowed = await request(web, preview, { method: 'POST', headers, body });
  assert.equal(allowed.status, 200, JSON.stringify(allowed.data));
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0], { content: `Welcome <@${userId}> to Test!`, allowedMentions: { parse: [] } });
});

test('OAuth redirect_uri adapts safely to Codespaces, localhost, untrusted hosts, and explicit overrides', async (t) => {
  const envKeys = [
    'CODESPACE_NAME',
    'GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN',
    'DASHBOARD_URL',
    'DASHBOARD_CALLBACK_URL',
    'DASHBOARD_PORT',
    'WEBSITE',
  ];
  const savedEnv = Object.fromEntries(envKeys.map((k) => [k, process.env[k]]));
  t.after(() => {
    for (const key of envKeys) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  const tokenRedirectUris = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.endsWith('/oauth2/token')) {
      const form = new URLSearchParams(init?.body || '');
      tokenRedirectUris.push(form.get('redirect_uri'));
      return Response.json({ access_token: 'test-token', expires_in: 60 });
    }
    if (url.endsWith('/users/@me/guilds')) return Response.json([]);
    assert.ok(url.endsWith('/users/@me'));
    return Response.json({ id: userId, username: 'moderator' });
  });

  process.env.CODESPACE_NAME = 'demo-space';
  process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN = 'app.github.dev';
  process.env.DASHBOARD_URL = 'http://localhost:3000';
  process.env.DASHBOARD_CALLBACK_URL = '';
  process.env.DASHBOARD_PORT = '3000';
  process.env.WEBSITE = '';

  const web = createWebServer();
  t.after(() => web.stop());

  assert.equal(web.webConfig.callbackUrl, 'https://demo-space-3000.app.github.dev/auth/callback');

  const codespacesStart = await request(web, '/auth/login', {
    headers: {
      'x-forwarded-host': 'demo-space-3000.app.github.dev',
      'x-forwarded-proto': 'https',
    },
  });
  const codespacesAuthUrl = new URL(codespacesStart.headers.location);
  assert.equal(
    codespacesAuthUrl.searchParams.get('redirect_uri'),
    'https://demo-space-3000.app.github.dev/auth/callback',
  );
  const codespacesCallback = await request(
    web,
    `/auth/callback?code=test&state=${codespacesAuthUrl.searchParams.get('state')}`,
    {
      headers: {
        cookie: cookie(codespacesStart, 'wynn_oauth_state='),
        'x-forwarded-host': 'demo-space-3000.app.github.dev',
        'x-forwarded-proto': 'https',
      },
    },
  );
  assert.equal(codespacesCallback.headers.location, '/dashboard');
  assert.equal(tokenRedirectUris.at(-1), 'https://demo-space-3000.app.github.dev/auth/callback');

  const localhostStart = await request(web, '/auth/login', {
    headers: { host: 'localhost:3000' },
  });
  const localhostAuthUrl = new URL(localhostStart.headers.location);
  assert.equal(localhostAuthUrl.searchParams.get('redirect_uri'), 'http://localhost:3000/auth/callback');
  const localhostStateCookieHeader = [].concat(localhostStart.headers['set-cookie'] || [])
    .find((v) => v.startsWith('wynn_oauth_state='));
  assert.ok(localhostStateCookieHeader);
  assert.equal(/;\s*Secure\b/i.test(localhostStateCookieHeader), false);

  const localhostCallback = await request(
    web,
    `/auth/callback?code=test&state=${localhostAuthUrl.searchParams.get('state')}`,
    {
      headers: {
        cookie: cookie(localhostStart, 'wynn_oauth_state='),
        host: 'localhost:3000',
      },
    },
  );
  assert.equal(localhostCallback.headers.location, '/dashboard');
  assert.equal(tokenRedirectUris.at(-1), 'http://localhost:3000/auth/callback');

  const untrustedStart = await request(web, '/auth/login', {
    headers: { host: 'evil.example.com' },
  });
  const untrustedAuthUrl = new URL(untrustedStart.headers.location);
  assert.equal(
    untrustedAuthUrl.searchParams.get('redirect_uri'),
    'https://demo-space-3000.app.github.dev/auth/callback',
  );

  process.env.DASHBOARD_CALLBACK_URL = 'https://custom.example.com/auth/callback';
  const customWeb = createWebServer();
  t.after(() => customWeb.stop());
  const customStart = await request(customWeb, '/auth/login', {
    headers: { host: 'localhost:3000' },
  });
  assert.equal(
    new URL(customStart.headers.location).searchParams.get('redirect_uri'),
    'https://custom.example.com/auth/callback',
  );
});
