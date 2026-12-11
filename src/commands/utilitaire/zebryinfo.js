const { baseEmbed } = require('../../utils/embed');
const config = require('../../../config.json');
const { version } = require('../../../package.json');

module.exports = {
  name: 'zebryinfo',
  aliases: ['botinfo'],
  description: 'Infos sur Zebry Gestion',
  async execute(client, message) {
    const embed = baseEmbed('primary')
      .setTitle(`${config.botEmoji} ${config.botName}`)
      .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '📊 Serveurs', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Utilisateurs', value: `${client.users.cache.size}`, inline: true },
        { name: '📁 Commandes', value: `${client.commands.size}`, inline: true },
        { name: '📡 Latence', value: `${Math.round(client.ws.ping)}ms`, inline: true },
        { name: '🔢 Version', value: `v${version}`, inline: true },
        { name: '💙 discord.js', value: 'v14', inline: true }
      );
    message.reply({ embeds: [embed] });
  },
};