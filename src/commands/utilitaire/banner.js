const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'banner',
  description: 'Bannière d\'un utilisateur',
  async execute(client, message, args) {
    const user = message.mentions.users.first() || message.author;
    const fetched = await user.fetch();
    if (!fetched.banner) return message.reply({ embeds: [baseEmbed('error').setDescription('Pas de bannière.')] });
    message.reply({ embeds: [baseEmbed('info').setImage(fetched.bannerURL({ size: 512 }))] });
  },
};