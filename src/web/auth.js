// Discord OAuth2 authentication, signed HttpOnly sessions, and permission checks.

const crypto = require('crypto');

const DISCORD_API = 'https://discord.com/api/v10';
const DISCORD_OAUTH_AUTHORIZE = 'https://discord.com/oauth2/authorize';
const DISCORD_OAUTH_TOKEN = 'https://discord.com/api/oauth2/token';

const SESSION_COOKIE = 'wynn_sid';
const STATE_COOKIE = 'wynn_oauth_state';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const GUILD_REFRESH_COOLDOWN_MS = 15 * 1000;

// Manage Server (0x20) or Administrator (0x8)
const PERM_ADMINISTRATOR = 0x8n;
const PERM_MANAGE_GUILD = 0x20n;

function createAuthManager(webConfig) {
  const sessions = new Map(); // sessionId -> { user, guilds, accessToken, refreshToken, expiresAt, createdAt, guildsFetchedAt }

  // Periodic expired session cleanup
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [id, session] of sessions.entries()) {
      if (session.expiresAt <= now) sessions.delete(id);
    }
  }, 15 * 60 * 1000);
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  function signValue(value) {
    const sig = crypto
      .createHmac('sha256', webConfig.sessionSecret)
      .update(value)
      .digest('base64url');
    return `${value}.${sig}`;
  }

  function verifySignedValue(signed) {
    if (!signed || typeof signed !== 'string') return null;
    const dot = signed.lastIndexOf('.');
    if (dot <= 0) return null;
    const value = signed.slice(0, dot);
    const sig = signed.slice(dot + 1);
    const expected = crypto
      .createHmac('sha256', webConfig.sessionSecret)
      .update(value)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return value;
  }

  function parseCookies(req) {
    const header = req.headers?.cookie;
    const out = {};
    if (!header) return out;
    for (const part of header.split(';')) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      if (!key) continue;
      try {
        out[key] = decodeURIComponent(val);
      } catch (_) {
        out[key] = val;
      }
    }
    return out;
  }

  function serializeCookie(name, value, opts = {}) {
    const parts = [`${name}=${encodeURIComponent(value)}`];
    parts.push(`Path=${opts.path || '/'}`);
    if (opts.maxAge !== undefined) parts.push(`Max-Age=${Math.max(0, Math.floor(opts.maxAge))}`);
    if (opts.httpOnly !== false) parts.push('HttpOnly');
    parts.push(`SameSite=${opts.sameSite || 'Lax'}`);
    if (opts.secure) parts.push('Secure');
    return parts.join('; ');
  }

  function appendCookie(res, cookieStr) {
    const existing = res.getHeader('Set-Cookie');
    if (!existing) {
      res.setHeader('Set-Cookie', [cookieStr]);
    } else if (Array.isArray(existing)) {
      res.setHeader('Set-Cookie', [...existing, cookieStr]);
    } else {
      res.setHeader('Set-Cookie', [existing, cookieStr]);
    }
  }

  function isSecureRequest(req) {
    const proto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (proto === 'https') return true;
    if (proto === 'http') return false;
    if (req?.socket?.encrypted) return true;
    if (typeof webConfig.resolveCallbackUrl === 'function' && (req?.headers?.['x-forwarded-host'] || req?.headers?.host)) {
      return webConfig.resolveCallbackUrl(req).startsWith('https://');
    }
    return webConfig.isSecureCookie;
  }

  function sanitizeReturnTo(target) {
    if (!target || typeof target !== 'string') return '/dashboard';
    // Only allow local relative paths (prevent open redirects)
    if (!target.startsWith('/') || target.startsWith('//')) return '/dashboard';
    return target;
  }

  function formatDiscordAvatar(user) {
    if (user.avatar) {
      const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
      return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
    }
    const idx = user.discriminator && user.discriminator !== '0'
      ? Number(user.discriminator) % 5
      : Number((BigInt(user.id) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
  }

  function formatGuildIcon(guild) {
    if (!guild.icon) return null;
    const ext = guild.icon.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=128`;
  }

  function canManageGuild(guild, userId) {
    if (!guild) return false;
    if (guild.owner) return true;
    if (webConfig.ownerId && userId && String(userId) === String(webConfig.ownerId)) return true;
    try {
      const perms = BigInt(guild.permissions ?? '0');
      return (perms & PERM_ADMINISTRATOR) === PERM_ADMINISTRATOR || (perms & PERM_MANAGE_GUILD) === PERM_MANAGE_GUILD;
    } catch (_) {
      return false;
    }
  }

  function buildAuthorizeUrl(req, res, returnTo = '/dashboard') {
    const safeReturn = sanitizeReturnTo(returnTo);
    const redirectUri = typeof webConfig.resolveCallbackUrl === 'function'
      ? webConfig.resolveCallbackUrl(req)
      : webConfig.callbackUrl;
    const nonce = crypto.randomBytes(24).toString('base64url');
    const statePayload = Buffer.from(JSON.stringify({ n: nonce, r: safeReturn, u: redirectUri, t: Date.now() })).toString('base64url');
    const signedState = signValue(statePayload);

    appendCookie(res, serializeCookie(STATE_COOKIE, signedState, {
      maxAge: STATE_TTL_MS / 1000,
      httpOnly: true,
      sameSite: 'Lax',
      secure: isSecureRequest(req),
    }));

    const params = new URLSearchParams({
      client_id: webConfig.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'identify guilds',
      state: nonce,
      prompt: 'none',
    });

    // If user explicitly wants to switch account, allow prompt=consent
    const reqUrl = new URL(req.url, webConfig.baseUrl);
    if (reqUrl.searchParams.get('switch') === '1') {
      params.set('prompt', 'consent');
    }

    return `${DISCORD_OAUTH_AUTHORIZE}?${params.toString()}`;
  }

  function verifyOAuthState(req, res, receivedState) {
    const cookies = parseCookies(req);
    const signed = cookies[STATE_COOKIE];

    // Clear state cookie regardless of outcome
    appendCookie(res, serializeCookie(STATE_COOKIE, '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'Lax',
      secure: isSecureRequest(req),
    }));

    if (!signed || !receivedState) return null;
    const rawPayload = verifySignedValue(signed);
    if (!rawPayload) return null;

    try {
      const parsed = JSON.parse(Buffer.from(rawPayload, 'base64url').toString('utf8'));
      if (!parsed || typeof parsed.n !== 'string') return null;
      if (Date.now() - Number(parsed.t || 0) > STATE_TTL_MS) return null;
      const a = Buffer.from(parsed.n);
      const b = Buffer.from(String(receivedState));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
      const fallbackUri = typeof webConfig.resolveCallbackUrl === 'function'
        ? webConfig.resolveCallbackUrl(req)
        : webConfig.callbackUrl;
      return {
        returnTo: sanitizeReturnTo(parsed.r),
        redirectUri: typeof parsed.u === 'string' && parsed.u ? parsed.u : fallbackUri,
      };
    } catch (_) {
      return null;
    }
  }

  async function exchangeCodeForToken(code, redirectUri = webConfig.callbackUrl) {
    const body = new URLSearchParams({
      client_id: webConfig.clientId,
      client_secret: webConfig.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri || webConfig.callbackUrl,
    });

    const resp = await fetch(DISCORD_OAUTH_TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!resp.ok) {
      const detail = await resp.text().catch(() => '');
      throw new Error(`Discord token exchange failed (${resp.status}): ${detail.slice(0, 200)}`);
    }

    return resp.json();
  }

  async function fetchDiscordUser(accessToken) {
    const resp = await fetch(`${DISCORD_API}/users/@me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!resp.ok) {
      throw new Error(`Failed to fetch Discord user (${resp.status})`);
    }
    const raw = await resp.json();
    return {
      id: raw.id,
      username: raw.username,
      globalName: raw.global_name || raw.username,
      discriminator: raw.discriminator,
      avatar: raw.avatar,
      avatarUrl: formatDiscordAvatar(raw),
      accentColor: raw.accent_color || null,
      isBotOwner: Boolean(webConfig.ownerId && String(raw.id) === String(webConfig.ownerId)),
    };
  }

  async function fetchDiscordGuilds(accessToken) {
    const resp = await fetch(`${DISCORD_API}/users/@me/guilds`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (resp.status === 429) {
      const err = new Error('Discord API rate limit reached. Please wait a few seconds and try again.');
      err.statusCode = 429;
      throw err;
    }
    if (!resp.ok) {
      throw new Error(`Failed to fetch Discord guilds (${resp.status})`);
    }
    const list = await resp.json();
    if (!Array.isArray(list)) return [];
    return list.map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon,
      iconUrl: formatGuildIcon(g),
      owner: Boolean(g.owner),
      permissions: String(g.permissions ?? '0'),
      features: Array.isArray(g.features) ? g.features : [],
    }));
  }

  function createSession(req, res, { user, guilds, tokenData }) {
    const sessionId = crypto.randomBytes(32).toString('base64url');
    const now = Date.now();
    const session = {
      id: sessionId,
      user,
      guilds,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || null,
      tokenExpiresAt: now + (Number(tokenData.expires_in) || 3600) * 1000,
      createdAt: now,
      guildsFetchedAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    sessions.set(sessionId, session);

    appendCookie(res, serializeCookie(SESSION_COOKIE, signValue(sessionId), {
      maxAge: SESSION_TTL_MS / 1000,
      httpOnly: true,
      sameSite: 'Lax',
      secure: isSecureRequest(req),
    }));

    return session;
  }

  function getSession(req) {
    const cookies = parseCookies(req);
    const signed = cookies[SESSION_COOKIE];
    if (!signed) return null;
    const sessionId = verifySignedValue(signed);
    if (!sessionId) return null;
    const session = sessions.get(sessionId);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      sessions.delete(sessionId);
      return null;
    }
    return session;
  }

  function destroySession(req, res) {
    const cookies = parseCookies(req);
    const signed = cookies[SESSION_COOKIE];
    if (signed) {
      const sessionId = verifySignedValue(signed);
      if (sessionId) sessions.delete(sessionId);
    }
    appendCookie(res, serializeCookie(SESSION_COOKIE, '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'Lax',
      secure: isSecureRequest(req),
    }));
  }

  async function refreshSessionGuilds(session, force = false) {
    if (!session || !session.accessToken) return [];
    const age = Date.now() - (session.guildsFetchedAt || 0);
    if (!force && age < GUILD_REFRESH_COOLDOWN_MS) {
      return session.guilds;
    }
    const guilds = await fetchDiscordGuilds(session.accessToken);
    session.guilds = guilds;
    session.guildsFetchedAt = Date.now();
    return guilds;
  }

  function getManageableGuild(session, guildId) {
    if (!session || !guildId) return null;
    const found = (session.guilds || []).find((g) => String(g.id) === String(guildId));
    if (!found) return null;
    return canManageGuild(found, session.user?.id) ? found : null;
  }

  return {
    buildAuthorizeUrl,
    verifyOAuthState,
    exchangeCodeForToken,
    fetchDiscordUser,
    fetchDiscordGuilds,
    createSession,
    getSession,
    destroySession,
    refreshSessionGuilds,
    canManageGuild,
    getManageableGuild,
    formatGuildIcon,
    cleanup() {
      clearInterval(cleanupTimer);
    },
  };
}

module.exports = { createAuthManager };
