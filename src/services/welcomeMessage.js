// Welcome messages from the legacy Discord configuration and dashboard drafts.

const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    SectionBuilder,
    ThumbnailBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    MessageFlags,
    PermissionFlagsBits,
} = require('discord.js');
const { applyVars, ctxFromMember } = require('./embedVars');

function replacePlaceholders(text, member) {
    if (!text) return text;

    const joinDate = member.joinedAt;
    const createDate = member.user.createdAt;

    const formatDate = (date) => {
        if (!date) return '';
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    };

    return text
        .replace(/\{mention\}/g, `<@${member.id}>`)
        .replace(/\{avatar\}/g, member.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .replace(/\{user\}/g, member.user.username)
        .replace(/\{user\.tag\}/g, member.user.tag || member.user.username)
        .replace(/\{user_nick\}/g, member.displayName || member.user.username)
        .replace(/\{joindate\}/g, formatDate(joinDate))
        .replace(/\{user_createdate\}/g, formatDate(createDate))
        .replace(/\{server\}/g, member.guild.name)
        .replace(/\{(?:count|memberCount)\}/g, String(member.guild.memberCount))
        .replace(/\{server_icon\}/g, member.guild.iconURL({ dynamic: true, size: 256 }) || '');
}

async function sendWelcomeMessage(channel, config, member, { preview = false } = {}) {
    const context = ctxFromMember(member, channel);
    const render = (text) => applyVars(replacePlaceholders(text, member), context);
    const allowedMentions = preview ? { parse: [] } : undefined;
    if (config.type === 'simple') {
        if (!config.message?.trim()) return null;
        const message = replacePlaceholders(config.message, member);
        if (preview) {
            if (!/\{(?:embed|container):[a-z0-9_-]{1,16}\}/i.test(message)) {
                const content = applyVars(message, context).trim().slice(0, 2000);
                return content ? channel.send({ content, allowedMentions }) : null;
            }
            const { compose } = require('./greeter');
            const result = await compose(member.guild, message, context);
            if (result.problem) throw Object.assign(new Error(result.problem), { statusCode: 400 });
            if (result.kind === 'embed' && !channel.permissionsFor(member.guild.members.me)?.has(PermissionFlagsBits.EmbedLinks)) {
                throw Object.assign(new Error('Wynn needs Embed Links in this channel.'), { statusCode: 403 });
            }
            return channel.send({ ...result.payload, allowedMentions });
        }
        const { sendWithContainerTag } = require('./containerSend');
        const { sendWithEmbedTag } = require('./embedSend');
        if (await sendWithContainerTag(channel, message, context)) return;
        if (await sendWithEmbedTag(channel, message, context)) return;
        return channel.send({ content: applyVars(message, context) });
    }

    const container = new ContainerBuilder();

    if (config.color) {
        container.setAccentColor(config.color);
    }

    const title = render(config.title || 'Welcome');
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`### ${title}`)
    );

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );

    const description = render(config.description || `Welcome to ${member.guild.name}!`);
    const thumbnailUrl = render(config.thumbnailUrl);

    if (thumbnailUrl) {
        const section = new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(description)
            )
            .setThumbnailAccessory(
                new ThumbnailBuilder().setURL(thumbnailUrl)
            );
        container.addSectionComponents(section);
    } else {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(description)
        );
    }

    const imageUrl = render(config.imageUrl);
    if (imageUrl) {
        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        );
        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(
                new MediaGalleryItemBuilder().setURL(imageUrl)
            )
        );
    }
    return channel.send({ components: [container], flags: MessageFlags.IsComponentsV2, ...(allowedMentions && { allowedMentions }) });
}

module.exports = { sendWelcomeMessage };
