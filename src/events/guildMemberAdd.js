const Guild = require('../database/models/Guild');
const Captcha = require('../database/models/Captcha');
const { track, punish, isWhitelisted } = require('../utils/antiraid');
const { errorEmbed } = require('../utils/embed');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    const guildData = await Guild.findOne({ guildId: member.guild.id });
    if (!guildData) return;

    // Creation limit
    if (guildData.antiraid.creationLimit > 0) {
      const age = Date.now() - member.user.createdTimestamp;
      if (age < guildData.antiraid.creationLimit) {
        await member.kick('Compte trop récent').catch(() => {});
        return;
      }
    }

    // Antitoken
    const at = guildData.antiraid.antitoken;
    if (at.enabled && !isWhitelisted(guildData, member.id)) {
      const count = track(member.guild.id, 'join', at.duration);
      if (count >= at.count) {
        member.guild.systemChannel?.send({ embeds: [errorEmbed(`🚨 **Antitoken** — ${count} joins en ${at.duration}ms.`)] }).catch(() => {});
        await punish(member.guild, guildData, member.user, 'Antitoken');
        if (at.lock) {
          await member.guild.channels.cache.forEach(c =>
            c.permissionOverwrites.edit(member.guild.roles.everyone, { SendMessages: false }).catch(() => {})
          );
        }
      }
    }

    // Captcha
    if (guildData.captcha.enabled && guildData.captcha.roleId) {
      await Captcha.findOneAndUpdate(
        { guildId: member.guild.id, userId: member.id },
        { verified: false },
        { upsert: true }
      );
      const delay = guildData.captcha.kickAfter || 300000;
      setTimeout(async () => {
        const c = await Captcha.findOne({ guildId: member.guild.id, userId: member.id });
        if (!c?.verified && member.kickable) {
          await member.kick('Captcha non complété').catch(() => {});
        }
      }, delay);
    }
  },
};