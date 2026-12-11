const Guild = require('../database/models/Guild');
const { track, punish, getAuditExecutor } = require('../utils/antiraid');
const { baseEmbed, errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    const guildData = await Guild.findOne({ guildId: member.guild.id });
    if (!guildData) return;

    if (guildData.logs?.messagelog?.enabled) {
      const ch = member.guild.channels.cache.get(guildData.logs.messagelog.channelId);
      if (ch) ch.send({ embeds: [baseEmbed('info').setDescription(`👋 **${member.user.tag}** a quitté.`)] }).catch(() => {});
    }

    if (guildData.antiraid?.antideco?.enabled) {
      const count = track(member.guild.id, 'deco', guildData.antiraid.antideco.duration);
      if (count >= guildData.antiraid.antideco.count) {
        const executor = await getAuditExecutor(member.guild, 20);
        if (executor) {
          member.guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antideco** — ${executor.tag}`)] }).catch(() => {});
          await punish(member.guild, guildData, executor);
        }
      }
    }
  },
};