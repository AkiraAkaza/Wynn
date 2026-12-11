// Developed by thiendi
// wynn — /language (alias: lang)
// ,language hindi sets the server language by code, English name or native name.

const { SlashCommandBuilder, ComponentType, MessageFlags, PermissionFlagsBits } = require('discord.js');
const ui = require('../../../services/ui');
const i18n = require('../../../localization');

const ID = 'hope_lang_select';
const V2 = MessageFlags.IsComponentsV2;
const DESCRIPTION = 'Choose the language I use in this server';
const canManage = (ctx) => (ctx.memberPermissions ?? ctx.member?.permissions)?.has?.(PermissionFlagsBits.ManageGuild);

const label = (code) => {
  const l = i18n.byCode.get(code) ?? i18n.byCode.get(i18n.DEFAULT);
  return `${l.flag} ${l.native}`;
};

function build(tr, note, disabled = false) {
  const options = i18n.LANGUAGES.map(l => ({
    label: l.native, value: l.code, description: l.name, emoji: l.flag, default: l.code === tr.lang,
  }));

  const c = ui.box();
  c.addTextDisplayComponents(ui.text(`### ${tr('language.title')}`));
  c.addTextDisplayComponents(ui.text(tr('language.current', { language: label(tr.lang) })));
  c.addActionRowComponents(ui.row(ui.select(ID, tr('language.placeholder'), options, { disabled })));
  if (note) c.addTextDisplayComponents(ui.text(note));
  c.addSeparatorComponents(ui.sep(false));
  c.addTextDisplayComponents(ui.text(ui.sub(tr('language.scope'))));
  return c;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('language')
    .setDescription(DESCRIPTION)
    .setDescriptionLocalizations(i18n.descriptionLocalizations('slash.language'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  name: 'language',
  aliases: ['lang', 'setlang'],
  description: DESCRIPTION,
  category: 'information',

  async execute(ctx, args = []) {
    const user = ctx.user ?? ctx.author;
    const guildId = ctx.guildId ?? ctx.guild?.id;
    const isSlash = ctx.isChatInputCommand?.() === true;
    const tr = i18n.translator(ctx, 'language');
    if (!guildId) return ui.say.error(ctx, tr('common.guildOnly'));
    if (!canManage(ctx)) return ui.say.error(ctx, tr('language.manageGuild'));

    // ,language hi  → set directly (prefix only)
    if (!isSlash && args.length) {
      const code = i18n.resolveCode(args.join(' '));
      if (!code) return ui.say.error(ctx, tr('language.unknown'));
      try {
        await i18n.setLanguage(guildId, code);
      } catch (err) {
        console.error('[language] save failed:', err.message);
        return ui.say.error(ctx, tr('language.saveFailed'));
      }
      return ui.say.success(ctx, i18n.translatorFor(code)('language.saved', { language: label(code) }));
    }

    const msg = await ui.send(ctx, build(tr), { ephemeral: isSlash });
    if (!msg?.createMessageComponentCollector) return msg;

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 300000,
      filter: async (i) => {
        const error = i.user.id !== user.id ? 'language.notYours'
          : !canManage(i) ? 'language.manageGuild' : null;
        if (!error) return true;
        try {
          await i.reply({
            components: [ui.fail(i18n.translator(ctx, 'language')(error))],
            flags: V2 | MessageFlags.Ephemeral,
          });
        } catch (_) { /* expired */ }
        return false;
      },
    });

    collector.on('collect', async (i) => {
      try {
        await i.deferUpdate();
        const code = i.values[0];
        if (!i18n.isSupported(code)) return;

        let note;
        try {
          await i18n.setLanguage(guildId, code);
          note = `${ui.ICON.success} ${i18n.translatorFor(code)('language.saved', { language: label(code) })}`;
        } catch (err) {
          console.error('[language] save failed:', err.message);
          note = i18n.translator(ctx, 'language')('language.saveFailed');
        }
        const current = i18n.translator(ctx, 'language');
        await i.editReply({ components: [build(current, note, collector.ended)], flags: V2 });
      } catch (err) {
        console.error('[language]', err.message);
      }
    });

    collector.on('end', async () => {
      const closed = { components: [build(i18n.translator(ctx, 'language'), null, true)], flags: V2 };
      try { await (isSlash ? ctx.editReply(closed) : msg.edit(closed)); } catch (_) { /* gone */ }
    });

    return msg;
  },
};
