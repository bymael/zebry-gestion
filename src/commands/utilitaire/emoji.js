const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'emoji',
  description: 'Récupère l\'image d\'un émoji',
  async execute(client, message, args) {
    const emoji = message.guild.emojis.cache.get(args[0]) || message.guild.emojis.cache.find(e => e.name === args[0]);
    if (!emoji) return message.reply({ embeds: [errorEmbed('Émoji introuvable.')] });
    message.reply({ embeds: [baseEmbed('info').setTitle(emoji.name).setImage(emoji.url)] });
  },
};