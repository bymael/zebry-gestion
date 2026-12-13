const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
  name: 'rate',
  description: 'Évalue le modérateur du ticket',
  async execute(client, message) {
    const embed = new EmbedBuilder().setColor(config.colors.primary)
      .setTitle('⭐ Évaluation du support')
      .setDescription('Clique sur une étoile pour évaluer ton expérience.');
    const row = new ActionRowBuilder().addComponents(
      ...[1, 2, 3, 4, 5].map(i =>
        new ButtonBuilder().setCustomId(`rate_${i}`).setLabel('⭐'.repeat(i)).setStyle(ButtonStyle.Secondary)
      )
    );
    message.reply({ embeds: [embed], components: [row] });
  },
};