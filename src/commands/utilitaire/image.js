const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'image',
  aliases: ['google'],
  description: 'Recherche Google Images',
  async execute(client, message, args) {
    const query = args.join(' ');
    if (!query) return message.reply({ embeds: [errorEmbed('Usage : `+image <mot-clé>`')] });
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch`;
    message.reply({ embeds: [baseEmbed('info').setTitle(`Résultats pour "${query}"`).setURL(url)] });
  },
};