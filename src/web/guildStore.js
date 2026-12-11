// Guild data & settings store for the dashboard API.
// Bridges the web API to the bot's PostgreSQL models, live Discord client, and in-memory caches.

const SUPPORTED_LANGUAGES = [
  { code: 'vi', native: 'Tiếng Việt', name: 'Vietnamese', flag: '🇻🇳' },
  { code: 'en', native: 'English', name: 'English', flag: '🇬🇧' },
  { code: 'ja', native: '日本語', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', native: '한국어', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh-CN', native: '简体中文', name: 'Chinese (Simplified)', flag: '🇨🇳' },
  { code: 'es', native: 'Español', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', native: 'Français', name: 'French', flag: '🇫🇷' },
  { code: 'de', native: 'Deutsch', name: 'German', flag: '🇩🇪' },
  { code: 'pt-BR', native: 'Português (Brasil)', name: 'Portuguese (Brazil)', flag: '🇧🇷' },
  { code: 'ru', native: 'Русский', name: 'Russian', flag: '🇷🇺' },
  { code: 'tr', native: 'Türkçe', name: 'Turkish', flag: '🇹🇷' },
  { code: 'id', native: 'Bahasa Indonesia', name: 'Indonesian', flag: '🇮🇩' },
  { code: 'hi', native: 'हिन्दी', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ar', native: 'العربية', name: 'Arabic', flag: '🇸🇦' },
];

const LANGUAGE_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));
const AUTOMOD_PUNISHMENTS = new Set(['delete', 'warn', 'mute', 'kick', 'ban']);
const ANTINUKE_PUNISHMENTS = new Set(['stripall', 'kick', 'ban']);
const LEVEL_MODES = new Set(['same', 'channel', 'dm', 'none']);

function lazyDeps() {
  try {
    const models = require('../database/schemas');
    const levels = require('../database/levels');
    const serverStats = require('../database/serverStats');
    let i18n = null;
    let branding = null;
    try { i18n = require('../localization'); } catch (_) {}
    try { branding = require('../services/branding'); } catch (_) {}
    return { models, levels, serverStats, i18n, branding, available: true };
  } catch (err) {
    return { available: false, error: err.message };
  }
}

function intToHex(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '';
  return '#' + (Number(val) & 0xffffff).toString(16).padStart(6, '0').toUpperCase();
}

function hexToInt(hex) {
  if (hex === null || hex === undefined || hex === '') return null;
  if (typeof hex === 'number' && Number.isFinite(hex)) return Math.max(0, Math.min(0xffffff, Math.floor(hex)));
  const cleaned = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return parseInt(cleaned, 16);
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanSnowflake(val) {
  if (val === null || val === undefined || val === '') return null;
  const s = String(val).trim();
  return /^\d{15,22}$/.test(s) ? s : null;
}

function cleanText(val, maxLen = 1800) {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s ? s.slice(0, maxLen) : null;
}

function cleanUrl(val) {
  if (val === null || val === undefined || val === '') return null;
  const s = String(val).trim();
  if (/^https?:\/\/\S+$/i.test(s) || /^\{[a-zA-Z0-9_.]+\}$/.test(s)) {
    return s.slice(0, 500);
  }
  return null;
}

const CHANNEL_PERMISSIONS = ['ViewChannel', 'SendMessages'];
const SETUP_PERMISSIONS = ['ManageMessages', 'ModerateMembers', 'KickMembers', 'BanMembers', 'ManageRoles'];

function welcomeValues(data) {
  return {
    channelId: cleanSnowflake(data.channelId),
    type: data.type === 'container' ? 'container' : 'simple',
    message: cleanText(data.message, 1900),
    title: cleanText(data.title, 250),
    description: cleanText(data.description, 1900),
    color: hexToInt(data.color),
    thumbnailUrl: cleanUrl(data.thumbnailUrl),
    imageUrl: cleanUrl(data.imageUrl),
  };
}

function requestError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

function extractGuildMeta(client, guildId, oauthGuild = null) {
  const live = client?.guilds?.cache?.get(String(guildId)) || null;
  if (!live) {
    return {
      id: String(guildId),
      name: oauthGuild?.name || 'Discord Server',
      iconUrl: oauthGuild?.iconUrl || null,
      memberCount: 0,
      botInGuild: false,
      channels: [],
      roles: [],
    };
  }

  const botMember = live.members?.me || null;
  const textChannels = [];
  const voiceChannels = [];
  for (const ch of live.channels.cache.values()) {
    // 0: GuildText, 5: GuildAnnouncement, 2: GuildVoice, 13: GuildStageVoice
    if (ch.type === 0 || ch.type === 5) {
      textChannels.push({
        id: ch.id,
        name: ch.name,
        type: ch.type,
        parentName: ch.parent?.name || null,
        position: ch.rawPosition ?? 0,
        missingSendPermissions: botMember ? ch.permissionsFor(botMember)?.missing(CHANNEL_PERMISSIONS) ?? CHANNEL_PERMISSIONS : null,
      });
    } else if (ch.type === 2 || ch.type === 13) {
      voiceChannels.push({
        id: ch.id,
        name: ch.name,
        type: ch.type,
        parentName: ch.parent?.name || null,
        position: ch.rawPosition ?? 0,
      });
    }
  }
  textChannels.sort((a, b) => a.position - b.position);
  voiceChannels.sort((a, b) => a.position - b.position);

  const botHighestPos = botMember?.roles?.highest?.position ?? 0;

  const roles = [];
  for (const role of live.roles.cache.values()) {
    if (role.id === live.id) continue; // skip @everyone
    roles.push({
      id: role.id,
      name: role.name,
      color: role.color ? intToHex(role.color) : '#99AAB5',
      position: role.position,
      managed: Boolean(role.managed),
      assignable: !role.managed && (!botMember || role.position < botHighestPos),
    });
  }
  roles.sort((a, b) => b.position - a.position);

  return {
    id: live.id,
    name: live.name,
    iconUrl: typeof live.iconURL === 'function' ? live.iconURL({ size: 128, extension: 'png' }) : (oauthGuild?.iconUrl || null),
    bannerUrl: typeof live.bannerURL === 'function' ? live.bannerURL({ size: 512 }) : null,
    memberCount: live.memberCount || 0,
    boostCount: live.premiumSubscriptionCount || 0,
    boostTier: live.premiumTier || 0,
    channelCount: live.channels.cache.size,
    roleCount: Math.max(0, live.roles.cache.size - 1),
    botInGuild: true,
    channels: textChannels,
    voiceChannels,
    roles,
    missingBotPermissions: botMember?.permissions.missing(SETUP_PERMISSIONS) ?? null,
  };
}

function createGuildStore({ client, webConfig }) {
  async function getSettings(guildId) {
    const deps = lazyDeps();
    if (!deps.available) {
      const err = new Error('Database is not connected. Start local PostgreSQL and check the DB_* settings.');
      err.statusCode = 503;
      throw err;
    }

    const { models, levels, i18n } = deps;
    const gid = String(guildId);

    const [
      prefixVal,
      langRow,
      guildCfg,
      botCustom,
      welcome,
      discordWelcome,
      farewell,
      joinDm,
      automod,
      antinuke,
      logging,
      levelCfg,
      autorole,
      confession,
      bump,
    ] = await Promise.all([
      models.GuildPrefix.getPrefix(gid).catch(() => null),
      models.GuildLanguage.findByPk(gid).catch(() => null),
      models.GuildConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      models.BotCustomization.read(gid).catch(() => ({ accentColor: null, userBio: null, nameStyle: null, mentionReply: true })),
      models.WelcomeConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      models.Greeting.findOne({ where: { guildId: gid, kind: 'welcome' }, attributes: ['enabled'] }).catch(() => null),
      models.FarewellConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      models.JoinDm.findByPk(gid).catch(() => null),
      models.AutomodConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      models.AntinukeConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      models.LoggingConfig.findOne({ where: { guildId: gid } }).catch(() => null),
      levels.guild(gid).catch(() => null),
      models.AutoRole.read(gid).catch(() => ({ humans: [], bots: [] })),
      models.ConfessionConfig.findByPk(gid).catch(() => null),
      models.BumpConfig.findByPk(gid).catch(() => null),
    ]);

    const currentLang = langRow?.language || (i18n ? i18n.languageOf(gid) : 'vi');

    return {
      general: {
        prefix: prefixVal || webConfig.prefix || ',',
        language: LANGUAGE_CODES.has(currentLang) ? currentLang : 'vi',
        accentColor: botCustom?.accentColor != null ? intToHex(botCustom.accentColor) : '',
        userBio: botCustom?.userBio || '',
        mentionReply: botCustom?.mentionReply !== false,
        autoreactEnabled: guildCfg ? Boolean(guildCfg.autoreactEnabled) : true,
        loggingEnabled: guildCfg ? Boolean(guildCfg.loggingEnabled) : false,
        welcomeInOn: guildCfg ? Boolean(guildCfg.welcomeInOn) : false,
        welcomeOutOn: guildCfg ? Boolean(guildCfg.welcomeOutOn) : false,
      },
      welcome: {
        managedInDiscord: Boolean(discordWelcome),
        discordEnabled: Boolean(discordWelcome?.enabled),
        enabled: guildCfg ? Boolean(guildCfg.welcomeInOn) : false,
        channelId: welcome?.channelId || '',
        type: welcome?.type || 'simple',
        message: welcome?.message || 'Chào mừng {user.mention} đến với **{server}**! Bạn là thành viên thứ #{server.members}.',
        title: welcome?.title || 'Chào mừng đến với {server}!',
        description: welcome?.description || 'Xin chào {user.mention}, chúc bạn có thời gian vui vẻ tại server.',
        color: welcome?.color != null ? intToHex(welcome.color) : '#F4C2C2',
        thumbnailUrl: welcome?.thumbnailUrl || '',
        imageUrl: welcome?.imageUrl || '',
      },
      farewell: {
        enabled: guildCfg ? Boolean(guildCfg.welcomeOutOn) : false,
        channelId: farewell?.channelId || '',
        type: farewell?.type || 'simple',
        message: farewell?.message || '**{user.tag}** vừa rời khỏi server. Hiện còn {memberCount} thành viên.',
        title: farewell?.title || 'Tạm biệt!',
        description: farewell?.description || '{user.tag} đã rời khỏi **{server}**.',
        color: farewell?.color != null ? intToHex(farewell.color) : '#2B2D31',
        thumbnailUrl: farewell?.thumbnailUrl || '',
        imageUrl: farewell?.imageUrl || '',
      },
      joindm: {
        enabled: joinDm ? Boolean(joinDm.enabled) : false,
        message: joinDm?.message || '',
        link: joinDm?.link || '',
        sent: joinDm?.sent || 0,
        failed: joinDm?.failed || 0,
      },
      automod: {
        enabled: automod ? Boolean(automod.enabled) : false,
        logChannelId: automod?.logChannelId || '',
        punishment: automod?.punishment || 'delete',
        muteDuration: automod?.muteDuration ?? 300,
        antiSpam: automod ? Boolean(automod.antiSpam) : true,
        antiLink: automod ? Boolean(automod.antiLink) : false,
        antiInvite: automod ? Boolean(automod.antiInvite) : true,
        antiBadWords: automod ? Boolean(automod.antiBadWords) : false,
        antiMassMention: automod ? Boolean(automod.antiMassMention) : true,
        antiCaps: automod ? Boolean(automod.antiCaps) : false,
        antiPing: automod ? Boolean(automod.antiPing) : false,
        antiSpamPunishment: automod?.antiSpamPunishment || 'delete',
        antiLinkPunishment: automod?.antiLinkPunishment || 'delete',
        antiInvitePunishment: automod?.antiInvitePunishment || 'delete',
        antiBadWordsPunishment: automod?.antiBadWordsPunishment || 'delete',
        antiMassMentionPunishment: automod?.antiMassMentionPunishment || 'delete',
        antiCapsPunishment: automod?.antiCapsPunishment || 'delete',
        antiPingPunishment: automod?.antiPingPunishment || 'delete',
        spamThreshold: automod?.spamThreshold ?? 5,
        spamInterval: automod?.spamInterval ?? 5,
        mentionLimit: automod?.mentionLimit ?? 5,
        capsPercentage: automod?.capsPercentage ?? 70,
        capsMinLength: automod?.capsMinLength ?? 10,
        badWords: automod ? automod.getBadWords() : [],
      },
      antinuke: {
        enabled: antinuke ? Boolean(antinuke.enabled) : false,
        logChannelId: antinuke?.logChannelId || '',
        punishment: antinuke?.punishment || 'stripall',
        threshold: antinuke?.threshold ?? 3,
        timeframe: antinuke?.timeframe ?? 60,
        antiBan: antinuke ? Boolean(antinuke.antiBan) : true,
        antiKick: antinuke ? Boolean(antinuke.antiKick) : true,
        antiChannelCreate: antinuke ? Boolean(antinuke.antiChannelCreate) : true,
        antiChannelDelete: antinuke ? Boolean(antinuke.antiChannelDelete) : true,
        antiRoleCreate: antinuke ? Boolean(antinuke.antiRoleCreate) : true,
        antiRoleDelete: antinuke ? Boolean(antinuke.antiRoleDelete) : true,
        antiRoleUpdate: antinuke ? Boolean(antinuke.antiRoleUpdate) : true,
        antiWebhook: antinuke ? Boolean(antinuke.antiWebhook) : true,
        antiBot: antinuke ? Boolean(antinuke.antiBot) : true,
        antiGuildUpdate: antinuke ? Boolean(antinuke.antiGuildUpdate) : false,
        antiEmoji: antinuke ? Boolean(antinuke.antiEmoji) : false,
        antiChannelEdit: antinuke ? Boolean(antinuke.antiChannelEdit) : false,
      },
      logging: {
        enabled: guildCfg ? Boolean(guildCfg.loggingEnabled) : false,
        messageLogsChannelId: logging?.messageLogsChannelId || logging?.messageEventsChannelId || '',
        memberLogsChannelId: logging?.memberLogsChannelId || logging?.userEventsChannelId || '',
        moderationLogsChannelId: logging?.moderationLogsChannelId || '',
        serverLogsChannelId: logging?.serverLogsChannelId || logging?.serverEventsChannelId || '',
        voiceLogsChannelId: logging?.voiceLogsChannelId || logging?.voiceEventsChannelId || '',
      },
      levels: {
        enabled: Boolean(levelCfg?.enabled),
        mode: levelCfg?.mode || 'same',
        channelId: levelCfg?.channel_id || '',
        message: levelCfg?.message || '',
        xpMin: levelCfg?.xp_min ?? 15,
        xpMax: levelCfg?.xp_max ?? 25,
        cooldown: levelCfg?.cooldown ?? 60,
        voice: Boolean(levelCfg?.voice),
        stack: levelCfg?.stack !== false,
        autoDelete: levelCfg?.auto_delete ?? 0,
      },
      autorole: {
        humans: Array.isArray(autorole?.humans) ? autorole.humans : [],
        bots: Array.isArray(autorole?.bots) ? autorole.bots : [],
      },
      community: {
        confession: {
          enabled: confession ? Boolean(confession.enabled) : false,
          channelId: confession?.channelId || '',
          reviewChannelId: confession?.reviewChannelId || '',
          votes: confession ? Boolean(confession.votes) : true,
          cooldown: confession?.cooldown ?? 60,
        },
        bump: {
          enabled: bump ? Boolean(bump.enabled) : false,
          channelId: bump?.channelId || '',
          roleId: bump?.roleId || '',
          thanks: bump ? Boolean(bump.thanks) : true,
          bumps: bump?.bumps ?? 0,
        },
      },
    };
  }

  async function updateSettingsSection(guildId, section, body) {
    const deps = lazyDeps();
    if (!deps.available) {
      const err = new Error('Database is not connected.');
      err.statusCode = 503;
      throw err;
    }

    const { models, levels, i18n, branding } = deps;
    const gid = String(guildId);
    const data = body && typeof body === 'object' ? body : {};

    switch (section) {
      case 'general': {
        if (typeof data.prefix === 'string') {
          const prefix = data.prefix.trim();
          if (!prefix || prefix.length > 5 || /\s/.test(prefix)) {
            const err = new Error('Prefix must be 1 to 5 non-whitespace characters.');
            err.statusCode = 400;
            throw err;
          }
          await models.GuildPrefix.setPrefix(gid, prefix);
        }

        if (typeof data.language === 'string') {
          if (!LANGUAGE_CODES.has(data.language)) {
            const err = new Error('Unsupported language code.');
            err.statusCode = 400;
            throw err;
          }
          if (i18n && typeof i18n.setLanguage === 'function') {
            await i18n.setLanguage(gid, data.language);
          } else {
            await models.GuildLanguage.upsert({ guildId: gid, language: data.language });
          }
        }

        const customPatch = {};
        if ('accentColor' in data) {
          const parsedColor = data.accentColor ? hexToInt(data.accentColor) : null;
          if (data.accentColor && parsedColor === null) {
            const err = new Error('Invalid hex color format (expected #RRGGBB).');
            err.statusCode = 400;
            throw err;
          }
          customPatch.accentColor = parsedColor;
          if (branding && typeof branding.setAccent === 'function') {
            branding.setAccent(gid, parsedColor);
          }
        }
        if ('userBio' in data) customPatch.userBio = cleanText(data.userBio, 300);
        if ('mentionReply' in data) customPatch.mentionReply = Boolean(data.mentionReply);
        if (Object.keys(customPatch).length) {
          await models.BotCustomization.write(gid, customPatch);
        }

        if ('autoreactEnabled' in data) {
          const [cfg] = await models.GuildConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
          cfg.autoreactEnabled = Boolean(data.autoreactEnabled);
          await cfg.save();
        }
        break;
      }

      case 'welcome': {
        const values = welcomeValues(data);
        if (data.enabled && (!values.channelId || (values.type === 'simple' && !values.message))) {
          throw requestError(400, 'Choose a channel and enter a welcome message before enabling it.');
        }
        await models.sequelize.transaction(async (transaction) => {
          if ('enabled' in data) {
            const [cfg] = await models.GuildConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid }, transaction });
            await cfg.update({ welcomeInOn: Boolean(data.enabled) }, { transaction });
          }
          const [row] = await models.WelcomeConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid }, transaction });
          await row.update(values, { transaction });
        });
        require('../events/welcomeEvent').invalidateConfig(gid);
        break;
      }

      case 'farewell': {
        const [cfg] = await models.GuildConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        if ('enabled' in data) {
          cfg.welcomeOutOn = Boolean(data.enabled);
          await cfg.save();
        }
        const [row] = await models.FarewellConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        row.channelId = cleanSnowflake(data.channelId);
        row.type = data.type === 'container' ? 'container' : 'simple';
        row.message = cleanText(data.message, 1900);
        row.title = cleanText(data.title, 250);
        row.description = cleanText(data.description, 1900);
        row.color = data.color ? hexToInt(data.color) : null;
        row.thumbnailUrl = cleanUrl(data.thumbnailUrl);
        row.imageUrl = cleanUrl(data.imageUrl);
        await row.save();
        break;
      }

      case 'joindm': {
        const [row] = await models.JoinDm.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        row.enabled = Boolean(data.enabled);
        row.message = cleanText(data.message, 1900);
        row.link = cleanUrl(data.link);
        await row.save();
        break;
      }

      case 'automod': {
        const [row] = await models.AutomodConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        row.enabled = Boolean(data.enabled);
        row.logChannelId = cleanSnowflake(data.logChannelId);
        row.punishment = AUTOMOD_PUNISHMENTS.has(data.punishment) ? data.punishment : 'delete';
        row.muteDuration = clampInt(data.muteDuration, 30, 2419200, 300);

        const toggles = ['antiSpam', 'antiLink', 'antiInvite', 'antiBadWords', 'antiMassMention', 'antiCaps', 'antiPing'];
        for (const t of toggles) {
          if (t in data) row[t] = Boolean(data[t]);
          const pKey = `${t}Punishment`;
          if (pKey in data && AUTOMOD_PUNISHMENTS.has(data[pKey])) {
            row[pKey] = data[pKey];
          }
        }

        row.spamThreshold = clampInt(data.spamThreshold, 2, 30, 5);
        row.spamInterval = clampInt(data.spamInterval, 2, 60, 5);
        row.mentionLimit = clampInt(data.mentionLimit, 2, 30, 5);
        row.capsPercentage = clampInt(data.capsPercentage, 30, 100, 70);
        row.capsMinLength = clampInt(data.capsMinLength, 5, 200, 10);

        if (Array.isArray(data.badWords)) {
          const words = [...new Set(
            data.badWords
              .map((w) => String(w).trim().toLowerCase())
              .filter((w) => w.length > 0 && w.length <= 64)
          )].slice(0, 200);
          row.badWords = JSON.stringify(words);
        }

        await row.save();
        break;
      }

      case 'antinuke': {
        const [row] = await models.AntinukeConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        row.enabled = Boolean(data.enabled);
        row.logChannelId = cleanSnowflake(data.logChannelId);
        row.punishment = ANTINUKE_PUNISHMENTS.has(data.punishment) ? data.punishment : 'stripall';
        row.threshold = clampInt(data.threshold, 1, 20, 3);
        row.timeframe = clampInt(data.timeframe, 10, 600, 60);

        const guards = [
          'antiBan', 'antiKick', 'antiChannelCreate', 'antiChannelDelete',
          'antiRoleCreate', 'antiRoleDelete', 'antiRoleUpdate', 'antiWebhook',
          'antiBot', 'antiGuildUpdate', 'antiEmoji', 'antiChannelEdit',
        ];
        for (const g of guards) {
          if (g in data) row[g] = Boolean(data[g]);
        }

        await row.save();
        break;
      }

      case 'logging': {
        const [cfg] = await models.GuildConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        cfg.loggingEnabled = Boolean(data.enabled);
        await cfg.save();

        const [row] = await models.LoggingConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
        row.messageLogsChannelId = cleanSnowflake(data.messageLogsChannelId);
        row.memberLogsChannelId = cleanSnowflake(data.memberLogsChannelId);
        row.moderationLogsChannelId = cleanSnowflake(data.moderationLogsChannelId);
        row.serverLogsChannelId = cleanSnowflake(data.serverLogsChannelId);
        row.voiceLogsChannelId = cleanSnowflake(data.voiceLogsChannelId);
        await row.save();
        break;
      }

      case 'levels': {
        const xpMin = clampInt(data.xpMin, 1, 500, 15);
        const xpMax = Math.max(xpMin, clampInt(data.xpMax, xpMin, 1000, 25));
        await levels.setGuild(gid, {
          enabled: Boolean(data.enabled),
          mode: LEVEL_MODES.has(data.mode) ? data.mode : 'same',
          channel_id: cleanSnowflake(data.channelId),
          message: cleanText(data.message, 1000),
          xp_min: xpMin,
          xp_max: xpMax,
          cooldown: clampInt(data.cooldown, 5, 3600, 60),
          voice: Boolean(data.voice),
          stack: Boolean(data.stack),
          auto_delete: clampInt(data.autoDelete, 0, 300, 0),
        });
        break;
      }

      case 'autorole': {
        const cleanRoles = (arr) => [...new Set((Array.isArray(arr) ? arr : []).map(cleanSnowflake).filter(Boolean))].slice(0, 15);
        await models.AutoRole.write(gid, {
          humans: cleanRoles(data.humans),
          bots: cleanRoles(data.bots),
        });
        break;
      }

      case 'community': {
        if (data.confession && typeof data.confession === 'object') {
          const c = data.confession;
          const [row] = await models.ConfessionConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
          row.enabled = Boolean(c.enabled);
          row.channelId = cleanSnowflake(c.channelId);
          row.reviewChannelId = cleanSnowflake(c.reviewChannelId);
          row.votes = Boolean(c.votes);
          row.cooldown = clampInt(c.cooldown, 0, 3600, 60);
          await row.save();
        }
        if (data.bump && typeof data.bump === 'object') {
          const b = data.bump;
          const [row] = await models.BumpConfig.findOrCreate({ where: { guildId: gid }, defaults: { guildId: gid } });
          row.enabled = Boolean(b.enabled);
          row.channelId = cleanSnowflake(b.channelId);
          row.roleId = cleanSnowflake(b.roleId);
          row.thanks = Boolean(b.thanks);
          await row.save();
        }
        break;
      }

      default: {
        const err = new Error(`Unknown settings section: ${section}`);
        err.statusCode = 400;
        throw err;
      }
    }

    return getSettings(gid);
  }

  async function getManagingMember(guild, userId) {
    let member;
    try {
      member = await guild.members.fetch({ user: userId, force: true });
    } catch (error) {
      if (Number(error.code) === 10007) throw requestError(403, 'You are no longer a member of this server.');
      throw error;
    }
    if (!member.permissions.has('ManageGuild')) throw requestError(403, 'You need Manage Server in this server.');
    return member;
  }

  async function previewWelcome(guildId, userId, body) {
    const guild = client?.isReady() && client.guilds.cache.get(guildId);
    if (!guild?.available || !guild.members.me) throw requestError(503, 'Wynn is not connected to this server.');
    const draft = welcomeValues(body || {});
    const channel = guild.channels.cache.get(draft.channelId);
    if (!channel?.isSendable() || ![0, 5].includes(channel.type)) {
      throw requestError(400, 'Choose a text channel in this server.');
    }

    const member = await getManagingMember(guild, userId);
    if (!channel.permissionsFor(member)?.has(CHANNEL_PERMISSIONS)) {
      throw requestError(403, 'You need permission to send messages in this channel.');
    }
    const missing = channel.permissionsFor(guild.members.me)?.missing(CHANNEL_PERMISSIONS) ?? CHANNEL_PERMISSIONS;
    if (missing.length) throw requestError(403, `Wynn needs these channel permissions: ${missing.join(', ')}.`);

    const { sendWelcomeMessage } = require('../services/welcomeMessage');
    try {
      const sent = await sendWelcomeMessage(channel, draft, member, { preview: true });
      if (!sent) throw requestError(400, 'Enter a welcome message before sending a test.');
      return { messageUrl: sent.url };
    } catch (error) {
      if (error.statusCode) throw error;
      if ([50001, 50013].includes(Number(error.code))) {
        throw requestError(403, 'Check Wynn’s channel permissions for this message and its media.');
      }
      if (error.status === 400 || error.name === 'ValidationError' || error.name === 'CombinedError') {
        throw requestError(400, 'Check the draft’s message length and image URLs.');
      }
      throw error;
    }
  }

  async function getOverview(guildId, oauthGuild = null) {
    const gid = String(guildId);
    const meta = extractGuildMeta(client, gid, oauthGuild);
    const deps = lazyDeps();

    if (!deps.available) {
      return {
        guild: meta,
        dbConnected: false,
        stats: {
          days: 14,
          messages: 0,
          reactions: 0,
          voiceSeconds: 0,
          joins: 0,
          leaves: 0,
          series: [],
          topChannels: [],
          topMembers: [],
          leaderboard: [],
          warnsCount: 0,
          activeTickets: 0,
        },
        modulesStatus: {},
      };
    }

    const { models, levels, serverStats } = deps;
    const days = 14;

    const [
      messages,
      reactions,
      voiceSeconds,
      membership,
      series,
      topChannelsRaw,
      topMembersRaw,
      topLevelsRaw,
      warnsCount,
      settings,
    ] = await Promise.all([
      serverStats.getMessageSum(gid, days).catch(() => 0),
      serverStats.getReactionSum(gid, days).catch(() => 0),
      serverStats.getVoiceSecondsSum(gid, days).catch(() => 0),
      serverStats.getJoinsLeavesSum(gid, days).catch(() => ({ joins: 0, leaves: 0 })),
      serverStats.getDailySeries(gid, days).catch(() => []),
      serverStats.getTopChannels(gid, days, 5).catch(() => []),
      serverStats.getTopMembers(gid, days, 5).catch(() => []),
      levels.top(gid, 5, 0).catch(() => []),
      models.Warn.count({ where: { guildId: gid } }).catch(() => 0),
      getSettings(gid).catch(() => null),
    ]);

    const liveGuild = client?.guilds?.cache?.get(gid) || null;
    const channelNameMap = new Map(meta.channels.map((c) => [c.id, c.name]));

    const resolveUser = (userId) => {
      const m = liveGuild?.members?.cache?.get(String(userId));
      const u = m?.user || client?.users?.cache?.get(String(userId));
      return {
        id: String(userId),
        name: m?.displayName || u?.globalName || u?.username || `User ${String(userId).slice(-4)}`,
        avatarUrl: u && typeof u.displayAvatarURL === 'function' ? u.displayAvatarURL({ size: 64, extension: 'png' }) : null,
      };
    };

    const topChannels = topChannelsRaw.map((c) => ({
      channelId: c.channelId,
      name: channelNameMap.get(c.channelId) || `channel-${String(c.channelId).slice(-4)}`,
      total: Number(c.total || 0),
    }));

    const topMembers = topMembersRaw.map((m) => ({
      ...resolveUser(m.userId),
      total: Number(m.total || 0),
    }));

    const leaderboard = topLevelsRaw.map((r, idx) => ({
      rank: idx + 1,
      ...resolveUser(r.user_id),
      xp: Number(r.xp || 0),
      level: Number(r.level || 0),
      messages: Number(r.messages || 0),
    }));

    const modulesStatus = settings
      ? {
          welcome: settings.welcome.managedInDiscord ? settings.welcome.discordEnabled : settings.welcome.enabled,
          farewell: settings.farewell.enabled,
          automod: settings.automod.enabled,
          antinuke: settings.antinuke.enabled,
          logging: settings.logging.enabled,
          levels: settings.levels.enabled,
          autorole: settings.autorole.humans.length > 0 || settings.autorole.bots.length > 0,
          confession: settings.community.confession.enabled,
          bump: settings.community.bump.enabled,
        }
      : {};

    return {
      guild: meta,
      dbConnected: true,
      stats: {
        days,
        messages,
        reactions,
        voiceSeconds,
        joins: membership.joins,
        leaves: membership.leaves,
        series,
        topChannels,
        topMembers,
        leaderboard,
        warnsCount,
      },
      modulesStatus,
    };
  }

  return {
    SUPPORTED_LANGUAGES,
    extractGuildMeta,
    getSettings,
    updateSettingsSection,
    getManagingMember,
    previewWelcome,
    getOverview,
  };
}

module.exports = { createGuildStore, SUPPORTED_LANGUAGES };
