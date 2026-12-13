const { baseEmbed } = require('../../utils/embed');
const Ticket = require('../../database/models/Ticket');

module.exports = {
  name: 'ticketratings',
  description: 'Avis sur les tickets',
  async execute(client, message) {
    const tickets = await Ticket.find({ guildId: message.guild.id, rating: { $exists: true } }).limit(20);
    if (!tickets.length) return message.reply({ embeds: [baseEmbed('info').setDescription('Aucun avis.')] });
    const desc = tickets.map(t => `• Ticket #${t.number} — <@${t.claimedBy || t.userId}> : ${'⭐'.repeat(t.rating)}`).join('\n');
    message.reply({ embeds: [baseEmbed('info').setTitle('📊 Avis tickets').setDescription(desc.slice(0, 4000))] });
  },
};