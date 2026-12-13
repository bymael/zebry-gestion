const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'setname',
  description: 'Change le nom du bot',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return;
    const name = args.join(' ');
    if (!name || name.length > 32) return message.reply({ embeds: [errorEmbed('Nom invalide (1-32).')] });
    await client.user.setUsername(name).catch(err => message.reply({ embeds: [errorEmbed(err.message)] }));
    message.reply({ embeds: [successEmbed(`Nom : ${name}`)] });
  },
};