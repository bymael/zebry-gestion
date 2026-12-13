const { successEmbed, errorEmbed } = require('../../utils/embed');
const Ticket = require('../../database/models/Ticket');
const { setTicketStatus } = require('../../utils/ticketUtils');

module.exports = {
  name: 'claim',
  description: 'Claim un ticket',
  async execute(client, message) {
    const ticket = await Ticket.findOne({ channelId: message.channel.id });
    if (!ticket) return message.reply({ embeds: [errorEmbed('Pas un ticket.')] });
    if (ticket.claimedBy) return message.reply({ embeds: [errorEmbed(`Déjà claim par <@${ticket.claimedBy}>.`)] });
    ticket.claimedBy = message.author.id;
    await ticket.save();
    await setTicketStatus(message.channel, 'claimed');
    message.reply({ embeds: [successEmbed(`Ticket claim par ${message.author}.`)] });
  },
};