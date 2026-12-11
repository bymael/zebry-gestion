const Captcha = require('../database/models/Captcha');
const Guild = require('../database/models/Guild');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(client, oldMember, newMember) {
    const gd = await Guild.findOne({ guildId: newMember.guild.id });
    if (!gd?.captcha?.enabled || !gd.captcha.roleId) return;
    if (!newMember.roles.cache.has(gd.captcha.roleId)) return;
    await Captcha.findOneAndUpdate(
      { guildId: newMember.guild.id, userId: newMember.id },
      { verified: true },
      { upsert: true }
    );
  },
};