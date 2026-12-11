const Guild = require('../database/models/Guild');
const { track, punish, isWhitelisted, getAuditExecutor } = require('../utils/antiraid');
const { errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'guildBanAdd',
  async execute(client, guild, user) {
    const guildData = await Guild.findOne({ guildId: guild.id });
    if (!guildData?.antiraid?.antiban?.enabled) return;
    const count = track(guild.id, 'ban', guildData.antiraid.antiban.duration);
    if (count >= guildData.antiraid.antiban.count) {
      const executor = await getAuditExecutor(guild, 22);
      if (executor && !isWhitelisted(guildData, executor.id)) {
        guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antiban** — ${executor.tag}`)] }).catch(() => {});
        await punish(guild, guildData, executor);
      }
    }
  },
};