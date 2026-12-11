const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'prefix',
  description: 'Change le préfixe',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const p = args[0];
    if (!p || p.length > 5) return message.reply({ embeds: [errorEmbed('Préfixe invalide.')] });
    guildData.prefix = p;
    await guildData.save();
    message.reply({ embeds: [successEmbed(`Préfixe : \`${p}\``)] });
  },
};