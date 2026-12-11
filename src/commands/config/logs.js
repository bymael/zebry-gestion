const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'logs',
  aliases: ['modlog', 'messagelog', 'voicelog'],
  description: 'Configure les logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const type = args[0];
    const channel = message.mentions.channels.first();
    if (!['modlog', 'messagelog', 'voicelog'].includes(type)) return message.reply({ embeds: [errorEmbed('Type : modlog | messagelog | voicelog')] });
    if (!channel) {
      guildData.logs[type].enabled = false;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${type} désactivé.`)] });
    }
    guildData.logs[type] = { channelId: channel.id, enabled: true };
    await guildData.save();
    message.reply({ embeds: [successEmbed(`${type} activé dans ${channel}`)] });
  },
};