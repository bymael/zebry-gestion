const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'clear',
  aliases: ['purge'],
  description: 'Supprime des messages',
  permissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],
  async execute(client, message, args) {
    const amount = parseInt(args[0]);
    if (!amount || amount < 1 || amount > 100) return message.reply({ embeds: [errorEmbed('Entre 1 et 100.')] });
    const deleted = await message.channel.bulkDelete(amount, true);
    const reply = await message.channel.send({ embeds: [successEmbed(`${deleted.size} message(s) supprimé(s).`)] });
    setTimeout(() => reply.delete().catch(() => {}), 3000);
  },
};