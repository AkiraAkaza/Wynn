# Wynn

A multipurpose Discord bot built on discord.js v14. Moderation, security, community tools, economy, music and server analytics, all with a clean Components V2 interface.

Default prefix is `,` and it can be changed per server. Most commands also work as slash commands.

## Features

- **Security and moderation**: antinuke, antiraid, lockdown, permission guard, automod, logging, purge, snipe, tickets, warnings with proof images
- **Community**: levels and rank cards, profiles, welcome and farewell cards, giveaways, birthdays, reaction roles, button roles, confessions, stat counters, bump reminders, family, voicemaster
- **Economy and fun**: economy, stocks, games, roleplay, reminders, todo, leaderboards
- **Music**: Lavalink playback through Poru with queue, filters, playlists, favorites, autoplay and lyrics
- **Analytics**: server overview, activity, messages, voice, membership and per member stats
- **Lookups**: Instagram, TikTok, Twitter, Reddit, YouTube, Twitch, GitHub, Pinterest and more
- **Optional extras**: AI chat, image generation, text to speech and background removal, each turned on by adding its key
- **Localization**: help and supported utility commands default to Vietnamese. Members with Manage Server can choose another language for their server using `/language`.
- **Web showcase & Dashboard**: built-in bot landing page, searchable command explorer (`/commands`, `/help`), and a server management dashboard with Discord OAuth2 login.

## Requirements

- Node.js 22.12 or newer
- PostgreSQL 13 or newer
- A Lavalink v4 server (only if you want music)

## Setup

```bash
git clone https://github.com/AkiraAkaza/Wynn.git
cd Wynn
npm ci
cp .env.example .env
```

Set `BOT_TOKEN`, `CLIENT_ID` and `OWNER_ID` in `.env`. Enable the [required Discord intents](#permissions) and prepare the [local database](#database) before starting the bot.

```bash
npm start
```

Wynn creates its database tables on the first start. On a hosting panel, set the same environment variables and use `npm start` as the start command. Keep credentials in your local `.env` or the hosting panel.

## Configuration

Required:

| Variable | Description |
|---|---|
| `BOT_TOKEN` | Bot token from the Discord Developer Portal |
| `CLIENT_ID` | Application ID |
| `OWNER_ID` | Your Discord user ID |

Common options:

| Variable | Description |
|---|---|
| `PREFIX` | Default prefix, `,` if empty |
| `SUPPORT_SERVER`, `WEBSITE` | Links used by the help and botinfo buttons |
| `HELP_BANNER` | Image link shown at the top of the help menu |
| `LAVALINK_HOSTS`, `LAVALINK_PORTS`, `LAVALINK_PASSWORDS`, `LAVALINK_SECURES` | Lavalink nodes, leave the host empty to run without music |
| `MUSIC_DEFAULT_PLATFORM` | `spsearch` (needs the LavaSrc plugin) or `ytsearch` |
| `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Local PostgreSQL connection, with defaults `5432`, `wynn`, and `wynn` for the port, database, and role |
| `DB_POOL_MAX` | Total connection pool target, defaults to `10` |
| `AUTOMOD_EXEMPT` | `mods`, `admins` or `none` |
| `DASHBOARD_ENABLED` | `true` (default) or `false` to disable the built-in website & dashboard |
| `DASHBOARD_PORT`, `DASHBOARD_URL` | Web port (defaults to `PORT` or `3000`) and public URL of the website |
| `CLIENT_SECRET`, `SESSION_SECRET` | Discord OAuth2 Client Secret (for Discord login) and cookie signing secret |

Everything else (AI providers, media tools, social lookups, premium links, log channels) is optional and listed with comments in [.env.example](.env.example).

## Website & Dashboard

The showcase website and Discord OAuth2 dashboard start automatically alongside the bot (`npm start`), or can be previewed standalone with `npm run web`.

To enable **Login with Discord**:

1. Open your application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Go to **OAuth2 → General**, copy your **Client Secret**, and set `CLIENT_SECRET` in `.env`.
3. Under **Redirects**, add `<DASHBOARD_URL>/auth/callback` (for local development: `http://localhost:3000/auth/callback`).
4. Set a random `SESSION_SECRET` in `.env` for persistent login sessions across restarts.

Open **Set Up Wynn** on a server’s dashboard to check channel and role permissions and jump to Welcome, AutoMod, Logging, Levels or AutoRole. In Welcome, use **Send Test Message** to post the current draft to the selected channel with mentions muted. Sending a test does not save or enable the draft. If the server already uses the Discord `/welcome` configuration, edit its active settings with that command.

### Health and readiness

- `GET /api/health` checks whether the web process is responding.
- `GET /api/ready` checks Discord and PostgreSQL when running alongside the bot. It returns HTTP 503 while either dependency is unavailable. In standalone showcase mode, both checks report `not_required`.

## Database

Run PostgreSQL on the same machine as the bot, listening on `127.0.0.1`. With PostgreSQL already running on Linux, create the default role and database as the PostgreSQL administrator.

```bash
sudo -u postgres createuser --pwprompt wynn
sudo -u postgres createdb --owner=wynn wynn
```

Set `DB_PASSWORD` in `.env` to the password you chose for that role. Set `DB_USER`, `DB_NAME`, and `DB_PORT` if you use a different local role, database, or port. Existing data can be restored from a PostgreSQL backup before starting the bot.

If startup reports `ECONNREFUSED`, start the local PostgreSQL service and confirm that it accepts connections on the configured port. For the default port, run `pg_isready -h 127.0.0.1 -p 5432`.

Temporary bans and roles created after this upgrade keep their expiration dates in PostgreSQL across bot restarts. Wynn checks overdue actions when Discord reconnects and retries failed expirations. Expirations created by an older running process only exist in its memory and cannot be recovered after restart.

## Emojis

Wynn uses text fallbacks when custom emoji are missing. On startup it uploads the missing images from `src/media/emoji-pack` to your Discord application, saves the IDs in the ignored local file `src/media/emoji-state.json`, and restarts after saving changes.

To add an emoji, put a PNG or GIF named exactly like its key into `tempassets/` and restart. Wynn reuses an application emoji when its name already exists. You can also set IDs directly in `src/media/emoji-state.json` and load them with the owner command `reload emojis`. When upgrading an older installation, copy your custom entries from `src/media/emojis.json` to `src/media/emoji-state.json`. See [the emoji key list](src/media/emojis.md).

## Permissions

Antinuke, the permission guard and logging need View Audit Log, Manage Roles, Kick Members, Ban Members and Moderate Members, plus a role placed above the members the bot should act on. Counters need Manage Channels.

Intents used, all requested in code: Guilds, Guild Members, Guild Moderation, Guild Emojis and Stickers, Guild Webhooks, Guild Invites, Guild Voice States, Guild Presences, Guild Messages, Message Content, Guild Message Reactions and Direct Messages. Enable the privileged ones (Server Members, Presence, Message Content) in the Developer Portal.

## Project structure

```
src/
  index.js     entry point
  events/          Discord event handlers
  modules/         commands (dual is prefix and slash, text, interactions)
  services/        shared logic, cards, music
  database/        schemas and queries
  localization/    language files
  settings/        configuration
  media/           fonts, badges, emoji data and pack
tools/             i18n checks
```

## Tests

Run `npm test` after installing dependencies. GitHub Actions runs the same suite on Node.js 22 and 24 with PostgreSQL 16. To include the PostgreSQL integration test locally, set `WYNN_TEST_POSTGRES=1` and point the `DB_*` variables at a local test database.

## Credits

Developed by thiendi.

The card fonts Courier Prime, Space Mono, Gloock and Outfit are licensed under the SIL Open Font License, the license files are in `src/media/fonts/cards/`.

## License

Released under the [ISC License](LICENSE).
