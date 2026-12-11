const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'avatar',
  aliases: ['pic'],
  description: 'Photo de profil',
  async execute(client, message, args) {
    const user = message.mentions.users.first() || message.author;
    message.reply({ embeds: [baseEmbed('info').setTitle(`Avatar de ${user.tag}`).setImage(user.displayAvatarURL({ size: 512 }))] });
  },
};