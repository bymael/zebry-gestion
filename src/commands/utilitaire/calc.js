const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'calc',
  description: 'Résout un calcul',
  async execute(client, message, args) {
    const expr = args.join(' ');
    if (!expr) return message.reply({ embeds: [errorEmbed('Usage : `+calc 2+2`')] });
    if (!/^[\d+\-*/().\s^%]+$/.test(expr)) return message.reply({ embeds: [errorEmbed('Caractères non autorisés.')] });
    try {
      const result = Function(`"use strict"; return (${expr})`)();
      message.reply({ embeds: [baseEmbed('success').setTitle('🧮 Calcul').setDescription(`\`${expr}\` = **${result}**`)] });
    } catch {
      message.reply({ embeds: [errorEmbed('Expression invalide.')] });
    }
  },
};