// Developed by thiendi
// @file test-i18n.js
// npm run test:i18n — checks the language engine without a database or Discord connection.

const assert = require('assert');
const path = require('path');

// fake database layer so persistence calls are recorded instead of hitting Postgres
const saved = [];
const modelsPath = path.join(__dirname, '..', 'src', 'database', 'schemas', 'index.js');
require.cache[modelsPath] = {
  id: modelsPath, filename: modelsPath, loaded: true,
  exports: {
    GuildLanguage: {
      findAll: async () => [{ guildId: 'A', language: 'ja' }, { guildId: 'OLD', language: 'invalid' }],
      upsert: async (row) => {
        if (row.language === 'de') throw new Error('write failed');
        saved.push(row);
      },
    },
  },
};

const i18n = require('../src/localization');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('  ✔', name); };

(async () => {
  await i18n.load();

  ok('saved server choices are loaded at startup', () => assert.strictEqual(i18n.languageOf('A'), 'ja'));

  ok('servers without a valid setting and DMs default to Vietnamese', () => {
    assert.strictEqual(i18n.languageOf('OLD'), 'vi');
    assert.strictEqual(i18n.translator({ guildId: 'NEW', commandName: 'ping', locale: 'fr' }).lang, 'vi');
    assert.strictEqual(i18n.translator({ commandName: 'help', locale: 'fr' }).lang, 'vi');
  });

  await i18n.setLanguage('B', 'es');
  ok('updating one server is persisted and leaves other servers alone', () => {
    assert.deepStrictEqual(saved.at(-1), { guildId: 'B', language: 'es' });
    assert.strictEqual(i18n.languageOf('A'), 'ja');
    assert.strictEqual(i18n.languageOf('B'), 'es');
  });

  await assert.rejects(i18n.setLanguage('B', 'de'), /write failed/);
  ok('a failed update leaves the saved language active', () => {
    assert.strictEqual(i18n.languageOf('B'), 'es');
  });

  const concurrent = await Promise.allSettled([i18n.setLanguage('C', 'de'), i18n.setLanguage('C', 'fr'), i18n.setLanguage('C', 'vi')]);
  ok('overlapping writes apply in order and recover after a failed write', () => {
    assert.deepStrictEqual(concurrent.map(result => result.status), ['rejected', 'fulfilled', 'fulfilled']);
    assert.deepStrictEqual(saved.slice(-2), [{ guildId: 'C', language: 'fr' }, { guildId: 'C', language: 'vi' }]);
    assert.strictEqual(i18n.languageOf('C'), 'vi');
  });

  ok('users in the same server get the same language', () => {
    const a = i18n.translator({ user: { id: '1' }, guildId: 'B', commandName: 'ping', locale: 'ja' });
    const b = i18n.translator({ user: { id: '2' }, guildId: 'B', commandName: 'ping', locale: 'vi' });
    assert.strictEqual(a.lang, 'es');
    assert.strictEqual(a('ping.latency', { value: '5ms' }), b('ping.latency', { value: '5ms' }));
  });

  ok('prefix commands use the server setting', () => {
    assert.strictEqual(i18n.translator({ guild: { id: 'A' }, invokedAs: 'ping' }).lang, 'ja');
  });

  ok('commands outside the scope always answer in English', () => {
    for (const cmd of ['ban', 'antinuke', 'automod', 'ticket', 'welcome', 'giveaway']) {
      assert.strictEqual(i18n.translator({ guildId: 'B', commandName: cmd }).lang, 'en', cmd);
    }
  });

  ok('prefix aliases resolve to the real command (h → help)', () => {
    const help = { name: 'help' };
    const client = { prefixCommands: new Map([['help', help], ['h', help]]) };
    assert.strictEqual(i18n.translator({ guildId: 'B', invokedAs: 'h', client }).lang, 'es');
  });

  ok('help uses the server setting when opened by another module', () => {
    assert.strictEqual(i18n.translator({ guildId: 'B', commandName: 'antinuke' }, 'help').lang, 'es');
  });

  ok('missing keys fall back to English, unknown keys return the key', () => {
    assert.strictEqual(i18n.translatorFor('hi')('no.such.key'), 'no.such.key');
  });

  ok('numbers use Latin digits and durations are localized', () => {
    const ar = i18n.translatorFor('ar');
    assert.ok(/^[0-9,.\s]+$/.test(ar.num(1234567)));
    assert.strictEqual(i18n.translatorFor('en').duration(93784000), '1d 2h 3m 4s');
    assert.ok(i18n.translatorFor('hi').duration(93784000).includes('दि'));
  });

  ok('language names resolve from code, English name or native name', () => {
    assert.strictEqual(i18n.resolveCode('hindi'), 'hi');
    assert.strictEqual(i18n.resolveCode('हिन्दी'), 'hi');
    assert.strictEqual(i18n.resolveCode('PT-br'), 'pt-BR');
    assert.strictEqual(i18n.resolveCode('klingon'), null);
  });

  ok('slash descriptions are localized for Discord', () => {
    const d = i18n.descriptionLocalizations('slash.language');
    assert.ok(d.hi && d.vi && d['es-ES'] && d['es-419'] && d['zh-TW']);
    assert.ok(Object.values(d).every(t => t.length <= 100));
  });

  console.log(`\n${n} checks passed`);
})().catch(e => { console.error('\n✖', e.message); process.exit(1); });
