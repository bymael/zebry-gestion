const Guild = require('../database/models/Guild');
const { track, punish, isWhitelisted, getAuditExecutor } = require('../utils/antiraid');
const { errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'channelDelete',
  async execute(client, channel) {
    if (!channel.guild) return;
    const guildData = await Guild.findOne({ guildId: channel.guild.id });
    if (!guildData?.antiraid?.antichannel?.enabled) return;
    const count = track(channel.guild.id, 'channelDelete', 10000);
    if (count >= 3) {
      const executor = await getAuditExecutor(channel.guild, 12);
      if (executor && !isWhitelisted(guildData, executor.id)) {
        channel.guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antichannel** — ${executor.tag}`)] }).catch(() => {});
        await punish(channel.guild, guildData, executor);
      }
    }
  },
};