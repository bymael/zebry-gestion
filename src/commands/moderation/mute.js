const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');
const ms = require('ms');

module.exports = {
  name: 'mute',
  aliases: ['tempmute'],
  description: 'Mute un membre',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [errorEmbed('Mentionne un membre.')] });
    const duration = ms(args[1] || '10m');
    if (!duration) return message.reply({ embeds: [errorEmbed('Durée invalide.')] });
    const reason = args.slice(2).join(' ') || 'Aucune raison';
    await member.timeout(duration, reason);
    message.reply({ embeds: [successEmbed(`**${member.user.tag}** mute ${args[1] || '10m'}.`)] });
  },
};