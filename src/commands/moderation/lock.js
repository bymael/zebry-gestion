const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embed');

module.exports = {
  name: 'lock',
  description: 'Verrouille un salon',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(client, message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
    message.reply({ embeds: [successEmbed('Salon verrouillé 🔒')] });
  },
};