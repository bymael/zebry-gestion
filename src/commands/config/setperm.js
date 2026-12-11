const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'setperm',
  description: 'Définit une permission custom',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const cmd = args[0], level = args[1];
    if (!cmd || !level) return message.reply({ embeds: [errorEmbed('Usage : `+setperm <cmd> <public|moderator|admin|owner>`')] });
    guildData.permissions.set(cmd, level);
    await guildData.save();
    message.reply({ embeds: [successEmbed(`\`${cmd}\` → \`${level}\``)] });
  },
};