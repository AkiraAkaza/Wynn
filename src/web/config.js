// Web showcase & dashboard configuration.
// Reads .env safely without exiting if bot-only variables are missing,
// so the web server works both embedded inside the bot and standalone.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const rootEnvPath = path.join(__dirname, '..', '..', '.env');

// Load .env manually if dotenv is not installed (e.g., standalone preview),
// or via dotenv when available.
try {
  require('dotenv').config({ path: rootEnvPath });
} catch (_) {
  if (fs.existsSync(rootEnvPath)) {
    const raw = fs.readFileSync(rootEnvPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else {
        const hashIdx = val.indexOf(' #');
        if (hashIdx !== -1) val = val.slice(0, hashIdx).trim();
      }
      if (process.env[key] === undefined) process.env[key] = val;
    }
  }
}

const env = (name, fallback = '') => {
  const v = process.env[name];
  return v === undefined || String(v).trim() === '' ? fallback : String(v).trim();
};

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function isLocalhostUrl(url) {
  if (!url) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(String(url).trim().replace(/\/+$/, ''));
}

function getCodespacesBaseUrl(port) {
  const name = env('CODESPACE_NAME');
  const domain = env('GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN');
  if (!name || !domain) return '';
  return `https://${name}-${port}.${domain}`;
}

function toOrigin(value) {
  if (!value) return '';
  try {
    return new URL(value).origin;
  } catch (_) {
    return '';
  }
}

function getWebConfig() {
  const port = Number(env('DASHBOARD_PORT') || env('PORT', '3000')) || 3000;
  const host = env('DASHBOARD_HOST', '0.0.0.0');
  const explicitDashboardUrl = env('DASHBOARD_URL');
  const websiteUrl = env('WEBSITE');
  const codespacesBaseUrl = getCodespacesBaseUrl(port);

  const rawBaseUrl = (explicitDashboardUrl && !(codespacesBaseUrl && isLocalhostUrl(explicitDashboardUrl)))
    ? explicitDashboardUrl
    : (websiteUrl || codespacesBaseUrl || explicitDashboardUrl || `http://localhost:${port}`);
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  const explicitCallbackUrl = env('DASHBOARD_CALLBACK_URL').replace(/\/+$/, '');
  const callbackUrl = explicitCallbackUrl || `${baseUrl}/auth/callback`;
  const clientId = env('CLIENT_ID', '');
  const clientSecret = env('CLIENT_SECRET', '');
  const sessionSecret = env('SESSION_SECRET', '') || EPHEMERAL_SESSION_SECRET;
  const isSecureCookie = baseUrl.startsWith('https://');

  const allowedOrigins = new Set(
    [
      baseUrl,
      explicitDashboardUrl,
      websiteUrl,
      codespacesBaseUrl,
      `http://localhost:${port}`,
      `http://127.0.0.1:${port}`,
    ]
      .map(toOrigin)
      .filter(Boolean),
  );
  const codespacesHost = codespacesBaseUrl ? new URL(codespacesBaseUrl).host.toLowerCase() : '';

  function resolveCallbackUrl(req) {
    if (explicitCallbackUrl) return explicitCallbackUrl;
    const forwardedHost = String(req?.headers?.['x-forwarded-host'] || '').split(',')[0].trim();
    const hostHeader = forwardedHost || String(req?.headers?.host || '').trim();
    if (!hostHeader) return callbackUrl;

    const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    let proto;
    if (forwardedProto === 'https' || forwardedProto === 'http') {
      proto = forwardedProto;
    } else if (req?.socket?.encrypted) {
      proto = 'https';
    } else if (codespacesHost && hostHeader.toLowerCase() === codespacesHost) {
      proto = 'https';
    } else {
      proto = 'http';
    }

    const origin = toOrigin(`${proto}://${hostHeader}`);
    if (origin && allowedOrigins.has(origin)) {
      return `${origin}/auth/callback`;
    }
    return callbackUrl;
  }

  return {
    enabled: env('DASHBOARD_ENABLED', 'true').toLowerCase() !== 'false',
    port,
    host,
    baseUrl,
    callbackUrl,
    explicitCallbackUrl,
    resolveCallbackUrl,
    botName: env('BOT_NAME', 'Wynn'),
    prefix: env('PREFIX', ','),
    clientId,
    clientSecret,
    ownerId: env('OWNER_ID', ''),
    supportServer: env('SUPPORT_SERVER', 'https://discord.gg/QNKHnnQFPc'),
    website: env('WEBSITE', baseUrl),
    premiumUrl: env('PREMIUM_URL', ''),
    voteUrl: env('VOTE_URL', ''),
    helpBanner: env('HELP_BANNER', ''),
    sessionSecret,
    hasCustomSessionSecret: Boolean(env('SESSION_SECRET', '')),
    isSecureCookie,
    oauthConfigured: Boolean(clientId && clientSecret),
    inviteUrl(guildId = '') {
      if (!clientId) return env('SUPPORT_SERVER', 'https://discord.gg/QNKHnnQFPc');
      const params = new URLSearchParams({
        client_id: clientId,
        permissions: '8',
        scope: 'bot applications.commands',
      });
      if (guildId) {
        params.set('guild_id', String(guildId));
        params.set('disable_guild_select', 'true');
      }
      return `https://discord.com/oauth2/authorize?${params.toString()}`;
    },
  };
}

module.exports = { getWebConfig };
