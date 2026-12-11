const RoleMenu = require('../database/models/RoleMenu');

module.exports = {
  name: 'messageReactionRemove',
  async execute(client, reaction, user) {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch().catch(() => null);
    if (!reaction.message.guild) return;
    const menu = await RoleMenu.findOne({ messageId: reaction.message.id, mode: 'reactions' });
    if (!menu) return;
    const option = menu.options.find(o => o.emoji === reaction.emoji.name || o.emoji === reaction.emoji.id);
    if (!option) return;
    const member = await reaction.message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return;
    await member.roles.remove(option.roleId).catch(() => {});
  },
};