const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'antispam',
  description: 'Configure l\'antispam',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    if (args[0] === 'on') { guildData.moderation.antispam.enabled = true; await guildData.save(); return message.reply({ embeds: [successEmbed('Activé.')] }); }
    if (args[0] === 'off') { guildData.moderation.antispam.enabled = false; await guildData.save(); return message.reply({ embeds: [successEmbed('Désactivé.')] }); }
    const [count, duration] = (args[0] || '').split('/');
    if (count && duration) {
      guildData.moderation.antispam.count = parseInt(count);
      guildData.moderation.antispam.duration = parseInt(duration);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${count} msgs / ${duration}ms`)] });
    }
    message.reply({ embeds: [errorEmbed('Usage : `+antispam <on|off|nombre/durée>`')] });
  },
};