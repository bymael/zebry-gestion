const Guild = require('../database/models/Guild');
const { track, punish, isWhitelisted, getAuditExecutor } = require('../utils/antiraid');
const { errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'roleCreate',
  async execute(client, role) {
    const guildData = await Guild.findOne({ guildId: role.guild.id });
    if (!guildData?.antiraid?.antirole?.enabled) return;
    const count = track(role.guild.id, 'roleCreate', 10000);
    if (count >= 3) {
      const executor = await getAuditExecutor(role.guild, 30);
      if (executor && !isWhitelisted(guildData, executor.id)) {
        await role.delete().catch(() => {});
        role.guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antirole** — ${executor.tag}`)] }).catch(() => {});
        await punish(role.guild, guildData, executor);
      }
    }
  },
};