const { successEmbed, errorEmbed } = require('../../utils/embed');
const { closeTicket, setTicketStatus } = require('../../utils/ticketUtils');

module.exports = {
  name: 'close',
  description: 'Ferme le ticket',
  async execute(client, message, args) {
    const reason = args.join(' ') || 'Aucune raison';
    await setTicketStatus(message.channel, 'closed');
    const result = await closeTicket(message.channel, message.author, reason);
    if (result.error) return message.reply({ embeds: [errorEmbed(result.error)] });
    message.reply({ embeds: [successEmbed('Ticket fermé. Suppression dans 5s.')] });
  },
};