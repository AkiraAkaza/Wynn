// Developed by thiendi

const { sendWelcomeMessage } = require('../services/welcomeMessage');
const { WelcomeConfig, GuildConfig } = require('../database/schemas');

const guildConfigCache = new Map();
const welcomeConfigCache = new Map();
const CACHE_TTL = 60000;

async function getGuildConfig(guildId) {
    const cached = guildConfigCache.get(guildId);
    if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.val;
    const val = await GuildConfig.findOne({ where: { guildId } });
    guildConfigCache.set(guildId, { val, ts: Date.now() });
    return val;
}

async function getWelcomeConfig(guildId) {
    const cached = welcomeConfigCache.get(guildId);
    if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.val;
    const val = await WelcomeConfig.findOne({ where: { guildId } });
    welcomeConfigCache.set(guildId, { val, ts: Date.now() });
    return val;
}

module.exports = {
    name: 'welcomeEvent',

    invalidateConfig(guildId) {
        guildConfigCache.delete(guildId);
        welcomeConfigCache.delete(guildId);
    },

    async init(client) {
        client.on('guildMemberAdd', async (member) => {
            if (member.user?.bot) return;   // never welcome bots
            try {
                // premium: extra welcome channels (each with its own message and auto-delete)
                require('../services/welcomeChannels').announce(member).catch((err) => console.error('Extra welcome error:', err));
                if (await require('../services/greeter').announce('welcome', member)) return;
                const guildConfig = await getGuildConfig(member.guild.id);
                if (!guildConfig || !guildConfig.welcomeInOn) return;

                const config = await getWelcomeConfig(member.guild.id);
                if (!config || !config.channelId) return;

                const channel = member.guild.channels.cache.get(config.channelId);
                if (!channel) return;

                await sendWelcomeMessage(channel, config, member);
            } catch (error) {
                console.error('Welcome event error:', error);
            }
        });
    }
};
