const { errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');
const { PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'say',
  description: 'Fait parler le bot',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id)) && !message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.reply({ embeds: [errorEmbed('Non autorisé.')] });
    }
    if (!args.length) return;
    message.delete().catch(() => {});
    message.channel.send(args.join(' '));
  },
};