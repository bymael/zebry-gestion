const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'mp',
  aliases: ['discussion'],
  description: 'Envoie un MP à un membre',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const target = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
    if (!target) return message.reply({ embeds: [errorEmbed('Membre introuvable.')] });
    const text = args.slice(1).join(' ');
    if (!text) return message.reply({ embeds: [errorEmbed('Message vide.')] });
    try {
      await target.send({ content: text });
      message.reply({ embeds: [successEmbed(`MP envoyé à ${target.tag}`)] });
    } catch {
      message.reply({ embeds: [errorEmbed('Impossible d\'envoyer le MP.')] });
    }
  },
};