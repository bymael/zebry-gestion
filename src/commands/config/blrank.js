const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'blrank',
  description: 'Blacklist de rangs',
  permissions: [PermissionFlagsBits.ManageRoles],
  async execute(client, message, args, guildData) {
    const sub = args[0];
    if (sub === 'add') {
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [errorEmbed('Mentionne un rôle.')] });
      if (!guildData.blacklistRank.includes(role.id)) guildData.blacklistRank.push(role.id);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${role} ajouté.`)] });
    }
    if (sub === 'del') {
      const role = message.mentions.roles.first();
      if (!role) return;
      guildData.blacklistRank = guildData.blacklistRank.filter(id => id !== role.id);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${role} retiré.`)] });
    }
    if (!sub || sub === 'list') {
      return message.reply({ embeds: [baseEmbed('info').setTitle('Blacklist Rank').setDescription(
        guildData.blacklistRank.map(id => `<@&${id}>`).join('\n') || 'Aucun rôle.'
      )] });
    }
    message.reply({ embeds: [errorEmbed('Usage : `+blrank <add/del/list> [rôle]`')] });
  },
};