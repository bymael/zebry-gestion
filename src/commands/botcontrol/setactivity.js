const { successEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'setactivity',
  aliases: ['activity'],
  description: 'Change l\'activité',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return;
    const text = args.join(' ') || `${client.guilds.cache.size} serveurs | +help`;
    client.user.setActivity(text, { type: 3 });
    message.reply({ embeds: [successEmbed(`Activité : ${text}`)] });
  },
};