const Guild = require('../database/models/Guild');
const { isWhitelisted, punish, getAuditExecutor } = require('../utils/antiraid');
const { errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'webhookUpdate',
  async execute(client, channel) {
    if (!channel.guild) return;
    const guildData = await Guild.findOne({ guildId: channel.guild.id });
    if (!guildData?.antiraid?.antiwebhook?.enabled) return;
    const executor = await getAuditExecutor(channel.guild, 50);
    if (executor && !isWhitelisted(guildData, executor.id)) {
      const webhooks = await channel.fetchWebhooks().catch(() => null);
      if (webhooks) for (const wh of webhooks.values()) await wh.delete().catch(() => {});
      channel.guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antiwebhook** — ${executor.tag}`)] }).catch(() => {});
      await punish(channel.guild, guildData, executor);
    }
  },
};