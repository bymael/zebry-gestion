const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'userinfo',
  aliases: ['user', 'ui'],
  description: 'Infos d\'un utilisateur',
  async execute(client, message, args) {
    const user = message.mentions.users.first() || message.author;
    const member = message.guild.members.cache.get(user.id);
    const embed = baseEmbed('info')
      .setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: user.id, inline: true },
        { name: 'Créé le', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: true },
        { name: 'Rejoint le', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>` : 'Inconnu', inline: true },
        { name: 'Rôles', value: member ? member.roles.cache.filter(r => r.id !== message.guild.id).map(r => r.toString()).join(', ') || 'Aucun' : 'Aucun' }
      );
    message.reply({ embeds: [embed] });
  },
};