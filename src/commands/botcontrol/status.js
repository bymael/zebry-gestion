const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

const STATUS_MAP = { online: 'online', idle: 'idle', dnd: 'dnd', invisible: 'invisible' };

module.exports = {
  name: 'online',
  aliases: ['idle', 'dnd', 'invisible'],
  description: 'Change le statut du bot',
  category: 'botcontrol',
  async execute(client, message) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const cmd = message.content.slice(1).split(' ')[0].toLowerCase();
    client.user.setStatus(STATUS_MAP[cmd] || 'online');
    message.reply({ embeds: [successEmbed(`Statut : ${cmd}`)] });
  },
};