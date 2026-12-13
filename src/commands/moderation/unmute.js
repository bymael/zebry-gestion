const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embed');

module.exports = {
  name: 'unmute',
  description: 'Unmute un membre',
  permissions: [PermissionFlagsBits.ModerateMembers],
  async execute(client, message) {
    const member = message.mentions.members.first();
    if (!member) return;
    await member.timeout(null);
    message.reply({ embeds: [successEmbed(`**${member.user.tag}** unmute.`)] });
  },
};