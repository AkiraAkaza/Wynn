// Built-in HTTP server for the Wynn showcase website & Discord OAuth2 dashboard.
// Zero external web framework dependencies (uses native Node.js http & fetch).

const http = require('http');
const fs = require('fs');
const path = require('path');
const { getWebConfig } = require('./config');
const { createAuthManager } = require('./auth');
const { getCommandsCatalog } = require('./commandsCatalog');
const { createGuildStore, SUPPORTED_LANGUAGES } = require('./guildStore');

const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY_BYTES = 256 * 1024; // 256 KB

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function redirect(res, location, status = 302) {
  res.writeHead(status, { Location: location });
  res.end();
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (_) {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(res, relPath) {
  const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(PUBLIC_DIR, normalized);
  if (!fullPath.startsWith(PUBLIC_DIR)) return false;

  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return false;
  const ext = path.extname(fullPath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html' ? 'no-cache' : 'public, max-age=3600';

  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': cacheControl,
  });
  fs.createReadStream(fullPath).pipe(res);
  return true;
}

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function createWebServer({ client = null, logger = null, checkPostgres = null } = {}) {
  const webConfig = getWebConfig();
  const auth = createAuthManager(webConfig);
  const guildStore = createGuildStore({ client, webConfig });
  const bootTime = Date.now();

  let postgresProbe;
  async function postgresStatus() {
    if (!checkPostgres) return 'not_required';
    if (!postgresProbe) {
      postgresProbe = Promise.resolve().then(checkPostgres)
        .then(() => 'ready', () => 'unavailable')
        .finally(() => { postgresProbe = null; });
    }
    let timeout;
    try {
      return await Promise.race([
        postgresProbe,
        new Promise(resolve => { timeout = setTimeout(resolve, 2_000, 'unavailable'); }),
      ]);
    } finally {
      clearTimeout(timeout);
    }
  }

  function getBotStats(req = null) {
    const isReady = Boolean(client && typeof client.isReady === 'function' && client.isReady());
    const catalog = getCommandsCatalog('vi');

    let guildCount = 0;
    let userCount = 0;
    let ping = 0;
    let uptimeMs = Date.now() - bootTime;
    let botTag = webConfig.botName;
    let botUsername = webConfig.botName;
    let botAvatarUrl = null;
    let slashCommandCount = catalog.totalCommands;

    if (isReady && client.user) {
      guildCount = client.guilds.cache.size;
      for (const g of client.guilds.cache.values()) {
        userCount += g.memberCount || 0;
      }
      ping = Math.max(0, Math.round(client.ws?.ping ?? 0));
      uptimeMs = client.uptime || uptimeMs;
      botTag = client.user.tag || client.user.username;
      botUsername = client.user.username;
      botAvatarUrl = typeof client.user.displayAvatarURL === 'function'
        ? client.user.displayAvatarURL({ size: 256, extension: 'png' })
        : null;
      if (client.commands?.size) {
        slashCommandCount = Math.max(catalog.totalCommands, client.commands.size);
      }
    }

    return {
      botName: botUsername || webConfig.botName,
      botTag,
      botAvatarUrl,
      prefix: webConfig.prefix,
      online: isReady,
      guildCount,
      userCount,
      commandCount: slashCommandCount,
      categoryCount: catalog.totalCategories,
      ping,
      uptimeMs,
      inviteUrl: webConfig.inviteUrl(),
      supportServer: webConfig.supportServer,
      website: webConfig.website,
      premiumUrl: webConfig.premiumUrl,
      voteUrl: webConfig.voteUrl,
      oauthConfigured: webConfig.oauthConfigured,
      callbackUrl: typeof webConfig.resolveCallbackUrl === 'function' && req
        ? webConfig.resolveCallbackUrl(req)
        : webConfig.callbackUrl,
      languages: SUPPORTED_LANGUAGES,
    };
  }

  async function handleRequest(req, res) {
    setSecurityHeaders(res);

    const parsedUrl = new URL(req.url, webConfig.baseUrl);
    const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
    const method = (req.method || 'GET').toUpperCase();

    try {
      // ---- Direct shortcut redirects ----
      if (method === 'GET' && pathname === '/invite') {
        const gid = parsedUrl.searchParams.get('guild_id') || '';
        return redirect(res, webConfig.inviteUrl(gid));
      }

      if (method === 'GET' && pathname === '/support') {
        return redirect(res, webConfig.supportServer || '/');
      }

      // ---- Discord OAuth2 routes ----
      if (method === 'GET' && pathname === '/auth/login') {
        if (!webConfig.oauthConfigured) {
          return redirect(res, '/dashboard?error=oauth_not_configured');
        }
        const returnTo = parsedUrl.searchParams.get('returnTo') || '/dashboard';
        const url = auth.buildAuthorizeUrl(req, res, returnTo);
        return redirect(res, url);
      }

      if (method === 'GET' && pathname === '/auth/callback') {
        if (!webConfig.oauthConfigured) {
          return redirect(res, '/dashboard?error=oauth_not_configured');
        }
        const oauthError = parsedUrl.searchParams.get('error');
        if (oauthError) {
          return redirect(res, `/dashboard?error=${encodeURIComponent(oauthError)}`);
        }

        const code = parsedUrl.searchParams.get('code');
        const state = parsedUrl.searchParams.get('state');
        const verifiedState = auth.verifyOAuthState(req, res, state);

        if (!code || !verifiedState) {
          return redirect(res, '/dashboard?error=invalid_state');
        }

        try {
          const tokenData = await auth.exchangeCodeForToken(code, verifiedState.redirectUri);
          const [user, guilds] = await Promise.all([
            auth.fetchDiscordUser(tokenData.access_token),
            auth.fetchDiscordGuilds(tokenData.access_token),
          ]);
          auth.createSession(req, res, { user, guilds, tokenData });
          return redirect(res, verifiedState.returnTo);
        } catch (err) {
          if (logger?.error) logger.error(`OAuth callback error: ${err.message}`);
          return redirect(res, '/dashboard?error=auth_failed');
        }
      }

      if ((method === 'POST' || method === 'GET') && pathname === '/auth/logout') {
        auth.destroySession(req, res);
        if (method === 'POST') return sendJson(res, 200, { ok: true });
        return redirect(res, '/');
      }

      // ---- Public API ----
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, uptimeMs: Date.now() - bootTime });
      }

      if (method === 'GET' && pathname === '/api/ready') {
        const postgres = await postgresStatus();
        const discord = client ? (client.isReady() ? 'ready' : 'unavailable') : 'not_required';
        const ok = postgres !== 'unavailable' && discord !== 'unavailable';
        return sendJson(res, ok ? 200 : 503, { ok, discord, postgres });
      }

      if (method === 'GET' && pathname === '/api/info') {
        return sendJson(res, 200, getBotStats(req));
      }

      if (method === 'GET' && pathname === '/api/commands') {
        const lang = parsedUrl.searchParams.get('lang') === 'en' ? 'en' : 'vi';
        return sendJson(res, 200, getCommandsCatalog(lang));
      }

      if (method === 'GET' && pathname === '/api/auth/me') {
        const session = auth.getSession(req);
        return sendJson(res, 200, {
          authenticated: Boolean(session),
          oauthConfigured: webConfig.oauthConfigured,
          callbackUrl: typeof webConfig.resolveCallbackUrl === 'function'
            ? webConfig.resolveCallbackUrl(req)
            : webConfig.callbackUrl,
          user: session ? session.user : null,
        });
      }

      // ---- Authenticated Dashboard API ----
      if (pathname === '/api/guilds' && method === 'GET') {
        const session = auth.getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });

        const manageable = (session.guilds || []).filter((g) => auth.canManageGuild(g, session.user.id));
        const botReady = Boolean(client && typeof client.isReady === 'function' && client.isReady());

        const installed = [];
        const invitable = [];

        for (const g of manageable) {
          const liveGuild = botReady ? client.guilds.cache.get(g.id) : null;
          const entry = {
            id: g.id,
            name: liveGuild?.name || g.name,
            iconUrl: liveGuild && typeof liveGuild.iconURL === 'function'
              ? liveGuild.iconURL({ size: 128, extension: 'png' })
              : g.iconUrl,
            owner: g.owner,
            memberCount: liveGuild?.memberCount || null,
            botInGuild: Boolean(liveGuild),
            inviteUrl: webConfig.inviteUrl(g.id),
          };
          if (liveGuild) installed.push(entry);
          else invitable.push(entry);
        }

        installed.sort((a, b) => a.name.localeCompare(b.name));
        invitable.sort((a, b) => a.name.localeCompare(b.name));

        return sendJson(res, 200, {
          botOnline: botReady,
          installed,
          invitable,
        });
      }

      if (pathname === '/api/guilds/refresh' && method === 'POST') {
        const session = auth.getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });
        await auth.refreshSessionGuilds(session, false);
        return sendJson(res, 200, { ok: true, count: session.guilds.length });
      }

      // Guild-scoped routes: /api/guilds/:guildId/...
      const guildMatch = pathname.match(/^\/api\/guilds\/(\d{15,22})(?:\/(overview|settings|preview)(?:\/([a-z]+))?)?$/);
      if (guildMatch) {
        const session = auth.getSession(req);
        if (!session) return sendJson(res, 401, { error: 'Authentication required' });

        const [, guildId, resource, section] = guildMatch;
        const oauthGuild = auth.getManageableGuild(session, guildId);
        if (!oauthGuild) {
          return sendJson(res, 403, { error: 'You need Manage Server or Administrator permission in this server.' });
        }

        const botReady = Boolean(client && typeof client.isReady === 'function' && client.isReady());
        if (botReady && !client.guilds.cache.has(guildId)) {
          return sendJson(res, 404, {
            error: 'Bot is not in this server yet.',
            inviteUrl: webConfig.inviteUrl(guildId),
          });
        }

        if (resource === 'preview' && section === 'welcome' && method === 'POST') {
          const contentType = req.headers['content-type']?.split(';')[0].trim().toLowerCase();
          if (contentType !== 'application/json') return sendJson(res, 415, { error: 'Send the welcome draft as JSON.' });
          const body = await readJsonBody(req);
          const preview = await guildStore.previewWelcome(guildId, session.user.id, body);
          return sendJson(res, 200, { ok: true, ...preview });
        }

        if (resource === 'overview' && method === 'GET') {
          const overview = await guildStore.getOverview(guildId, oauthGuild);
          return sendJson(res, 200, overview);
        }

        if (resource === 'settings' && !section && method === 'GET') {
          const [settings, overview] = await Promise.all([
            guildStore.getSettings(guildId),
            guildStore.getOverview(guildId, oauthGuild),
          ]);
          return sendJson(res, 200, {
            guild: overview.guild,
            settings,
            languages: SUPPORTED_LANGUAGES,
          });
        }

        if (resource === 'settings' && section && (method === 'PUT' || method === 'PATCH')) {
          if (botReady) await guildStore.getManagingMember(client.guilds.cache.get(guildId), session.user.id);
          const body = await readJsonBody(req);
          const updated = await guildStore.updateSettingsSection(guildId, section, body);
          return sendJson(res, 200, { ok: true, settings: updated });
        }
      }

      // Unknown API route -> 404 JSON
      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found' });
      }

      // ---- Static assets ----
      if (method === 'GET' && pathname !== '/' && path.extname(pathname)) {
        if (serveStatic(res, pathname.slice(1))) return;
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      // ---- SPA HTML shell for /, /commands, /help, /dashboard, /dashboard/:id ----
      if (method === 'GET') {
        if (serveStatic(res, 'index.html')) return;
      }

      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
    } catch (err) {
      const status = err.statusCode || 500;
      if (status >= 500 && logger?.error) {
        logger.error(`Web server error on ${method} ${pathname}: ${err.message}`);
      }
      if (pathname.startsWith('/api/')) {
        return sendJson(res, status, { error: err.message || 'Internal server error' });
      }
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.message || 'Internal server error');
    }
  }

  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal server error');
      }
      if (logger?.error) logger.error(`Unhandled web error: ${err.message}`);
    });
  });

  function start() {
    return new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(webConfig.port, webConfig.host, () => {
        server.removeListener('error', reject);
        resolve({
          port: webConfig.port,
          host: webConfig.host,
          url: webConfig.baseUrl,
          oauthConfigured: webConfig.oauthConfigured,
        });
      });
    });
  }

  function stop() {
    auth.cleanup();
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  }

  return { server, start, stop, webConfig };
}

module.exports = { createWebServer };
