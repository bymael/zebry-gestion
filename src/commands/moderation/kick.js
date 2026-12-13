const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'kick',
  description: 'Expulse un membre',
  permissions: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [errorEmbed('Mentionne un membre.')] });
    const reason = args.slice(1).join(' ') || 'Aucune raison';
    if (!member.kickable) return message.reply({ embeds: [errorEmbed('Impossible.')] });
    await member.kick(reason);
    message.reply({ embeds: [successEmbed(`**${member.user.tag}** expulsé.`)] });
  },
};