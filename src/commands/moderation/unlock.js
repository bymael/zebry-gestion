const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embed');

module.exports = {
  name: 'unlock',
  description: 'Déverrouille un salon',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(client, message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
    message.reply({ embeds: [successEmbed('Salon déverrouillé 🔓')] });
  },
};