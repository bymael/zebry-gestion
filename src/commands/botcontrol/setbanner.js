const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'setbanner',
  description: 'Change la bannière',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return;
    const url = message.attachments.first()?.url || args[0];
    if (!url) return message.reply({ embeds: [errorEmbed('Envoie une image ou un lien.')] });
    await client.user.setBanner(url).catch(err => message.reply({ embeds: [errorEmbed(err.message)] }));
    message.reply({ embeds: [successEmbed('Bannière mise à jour !')] });
  },
};