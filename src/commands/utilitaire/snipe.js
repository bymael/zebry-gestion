const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'snipe',
  description: 'Dernier message supprimé',
  async execute(client, message) {
    const sniped = client.snipeCache.get(message.channel.id);
    if (!sniped) return message.reply({ embeds: [baseEmbed('error').setDescription('Aucun message supprimé.')] });
    message.reply({
      embeds: [baseEmbed('info')
        .setAuthor({ name: sniped.author.tag, iconURL: sniped.author.displayAvatarURL() })
        .setDescription(sniped.content || '*Pas de texte*')],
    });
  },
};