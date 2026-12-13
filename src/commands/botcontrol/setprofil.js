const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'setprofil',
  aliases: ['set profil'],
  description: 'Modifie nom + avatar d\'un coup',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const attachment = message.attachments.first();
    if (!attachment) return message.reply({ embeds: [errorEmbed('Envoie une image en pièce jointe.')] });
    try {
      await client.user.setAvatar(attachment.url);
      if (args.length) await client.user.setUsername(args.join(' ').slice(0, 32));
      message.reply({ embeds: [successEmbed('Profil mis à jour !')] });
    } catch (err) {
      message.reply({ embeds: [errorEmbed(err.message)] });
    }
  },
};