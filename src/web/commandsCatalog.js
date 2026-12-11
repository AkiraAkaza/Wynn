// Builds the searchable command catalog for the website (/commands and /help).
// Pulls directly from src/services/helpMenu.js and localization JSON files,
// and falls back safely if discord.js / bot config isn't loaded (standalone mode).

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const LOCALE_DIR = path.join(__dirname, '..', 'localization', 'locales');
const HELP_MENU_PATH = path.join(__dirname, '..', 'services', 'helpMenu.js');

const localeCache = new Map();

function loadLocaleBundle(code) {
  const safeCode = code === 'en' ? 'en' : 'vi';
  if (localeCache.has(safeCode)) return localeCache.get(safeCode);
  try {
    const raw = fs.readFileSync(path.join(LOCALE_DIR, `${safeCode}.json`), 'utf8');
    const parsed = JSON.parse(raw);
    localeCache.set(safeCode, parsed);
    return parsed;
  } catch (_) {
    return {};
  }
}

function splitName(full) {
  const m = String(full || '').match(/^(.*?)\s*((?:[<\[].*)?)$/);
  return { cmd: (m?.[1] || '').trim(), args: (m?.[2] || '').trim() };
}

function descKey(regKey, rawName) {
  return `help.d.${regKey}.${splitName(rawName).cmd.replace(/\s+/g, '_') || 'root'}`;
}

let cachedRawData = null;

function extractHelpMenuData() {
  if (cachedRawData) return cachedRawData;

  // Attempt 1: Live require when running inside the bot process
  try {
    const helpMenu = require('../services/helpMenu');
    if (helpMenu && helpMenu.registry && Array.isArray(helpMenu.CATEGORIES)) {
      cachedRawData = { registry: helpMenu.registry, categories: helpMenu.CATEGORIES };
      return cachedRawData;
    }
  } catch (_) {
    // Fall through to static extraction for standalone mode
  }

  // Attempt 2: Safe static extraction of `registry` and `CATEGORIES` from helpMenu.js
  try {
    const src = fs.readFileSync(HELP_MENU_PATH, 'utf8');
    const regStart = src.indexOf('const registry = {');
    const catStart = src.indexOf('const CATEGORIES = [');
    const pageSizeStart = src.indexOf('const PAGE_SIZE =');

    if (regStart !== -1 && catStart !== -1 && pageSizeStart !== -1) {
      const regEnd = src.lastIndexOf('};', catStart);
      const regChunk = src.slice(regStart, regEnd + 2);
      const catChunk = src.slice(catStart, pageSizeStart);

      const sandbox = {
        roleplayActions: [
          'hug', 'kiss', 'pat', 'slap', 'cuddle', 'poke', 'bite', 'blush',
          'cry', 'dance', 'happy', 'highfive', 'kill', 'laugh', 'punch', 'smile', 'wave', 'wink',
        ],
      };
      vm.runInNewContext(`${regChunk}\n${catChunk}\nthis.__out = { registry, categories: CATEGORIES };`, sandbox, { timeout: 1000 });
      if (sandbox.__out?.registry && Array.isArray(sandbox.__out?.categories)) {
        cachedRawData = sandbox.__out;
        return cachedRawData;
      }
    }
  } catch (_) {
    // Fallback below
  }

  cachedRawData = {
    registry: {
      general: {
        title: 'General Commands',
        commands: [
          { name: 'help [command]', description: 'Show the help menu or a specific command' },
          { name: 'ping', description: "Check the bot's response time" },
          { name: 'botinfo', description: 'View detailed bot information' },
          { name: 'setprefix <prefix>', description: 'Change the prefix for this server' },
        ],
      },
    },
    categories: [
      { key: 'utility', label: 'Server Utility', desc: 'Everyday tools, lists, stats and more', from: [['general', '']] },
    ],
  };
  return cachedRawData;
}

const catalogCache = new Map();

function getCommandsCatalog(lang = 'vi') {
  const safeLang = lang === 'en' ? 'en' : 'vi';
  if (catalogCache.has(safeLang)) return catalogCache.get(safeLang);

  const { registry, categories } = extractHelpMenuData();
  const locale = loadLocaleBundle(safeLang);

  let totalCommands = 0;
  const formattedCategories = categories.map((cat) => {
    const commands = [];
    const seen = new Set();

    for (const [regKey, prefix] of cat.from) {
      const section = registry[regKey];
      if (!section || !Array.isArray(section.commands)) continue;
      const moduleLabel = String(section.title || regKey).replace(/ Commands$/i, '');

      for (const c of section.commands) {
        const { cmd, args } = splitName((prefix || '') + c.name);
        if (!cmd || seen.has(cmd)) continue;
        seen.add(cmd);

        const k = descKey(regKey, c.name);
        const localizedDesc = safeLang !== 'en' && locale[k] ? locale[k] : c.description;

        commands.push({
          name: cmd,
          args,
          module: regKey,
          moduleLabel,
          description: localizedDesc || c.description || '',
          descriptionEn: c.description || '',
        });
      }
    }

    totalCommands += commands.length;

    return {
      key: cat.key,
      label: locale[`help.cat.${cat.key}.label`] || cat.label,
      description: locale[`help.cat.${cat.key}.desc`] || cat.desc,
      count: commands.length,
      commands,
    };
  });

  const payload = {
    lang: safeLang,
    totalCommands,
    totalCategories: formattedCategories.length,
    categories: formattedCategories,
  };

  catalogCache.set(safeLang, payload);
  return payload;
}

module.exports = { getCommandsCatalog };
