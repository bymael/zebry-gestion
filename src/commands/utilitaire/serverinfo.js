const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'serverinfo',
  aliases: ['si'],
  description: 'Infos du serveur',
  async execute(client, message) {
    const g = message.guild;
    const embed = baseEmbed('info')
      .setTitle(`🏰 ${g.name}`)
      .setThumbnail(g.iconURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: g.id, inline: true },
        { name: 'Owner', value: `<@${g.ownerId}>`, inline: true },
        { name: 'Membres', value: `${g.memberCount}`, inline: true },
        { name: 'Salons', value: `${g.channels.cache.size}`, inline: true },
        { name: 'Rôles', value: `${g.roles.cache.size}`, inline: true },
        { name: 'Créé le', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:F>` }
      );
    message.reply({ embeds: [embed] });
  },
};