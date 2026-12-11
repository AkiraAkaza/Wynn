// Developed by thiendi

const {
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  MessageFlags,
  PermissionFlagsBits,
} = require('discord.js');
const ms = require('ms');
const { roleBlocked } = require('../../../../services/roleTools');
const { getTemporaryModeration } = require('../../../../services/temporaryModeration');

function modReply(interaction, title, body, ephemeral = false) {
  const container = new ContainerBuilder().setAccentColor(0x2B2D31)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`**${title}**`))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
  const payload = { components: [container], flags: MessageFlags.IsComponentsV2 };
  if (interaction.deferred) return interaction.editReply(payload);
  return interaction.reply({ ...payload, flags: MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0) });
}

module.exports = {
  name: 'temprole',
  description: 'Temporarily add roles to users',

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user');
    const targetMember = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');
    const duration = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles))
      return modReply(interaction, 'Permission Denied', 'you need the **Manage Roles** permission~', true);

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles))
      return modReply(interaction, 'Missing Permissions', 'i’m missing the **Manage Roles** permission~', true);

    if (!targetMember)
      return modReply(interaction, 'User Not Found', 'User is not in this server.', true);

    const time = duration && duration.length <= 100 ? ms(duration) : undefined;
    if (!time || time < 1000 || time > 315360000000)
      return modReply(interaction, 'Invalid Duration', 'Provide a valid duration (e.g., 1h, 30m, 1d, 7d).', true);

    const roleError = roleBlocked(interaction.guild, interaction.member, role);
    if (roleError) return modReply(interaction, 'Cannot Assign Role', roleError, true);

    if (targetMember.roles.cache.has(role.id))
      return modReply(interaction, 'Role Already Assigned', 'User already has this role.', true);

    await interaction.deferReply();
    try {
      const applied = await getTemporaryModeration().apply(interaction.guild, targetMember.id, {
        roleId: role.id,
        duration: time,
        reason: `[TEMPROLE ${ms(time, { long: true })}] ${reason}`,
      });
      if (!applied) return modReply(interaction, 'Role Already Assigned', 'User already has this role.', true);

      await modReply(interaction, 'Temporary Role Added',
        `**User:** ${targetUser}\n**Role:** ${role}\n**Duration:** ${ms(time, { long: true })}\n**Added by:** ${interaction.user.tag}\n**Reason:** ${reason}`);
    } catch (error) {
      const msg = error.code === 50013 ? 'I lack the permissions to manage this role.' : 'Failed to add temporary role.';
      await modReply(interaction, 'Error', msg, true);
    }
  },
};
