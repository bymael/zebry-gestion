const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'badwords',
  description: 'Gère les mots interdits',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const sub = args[0];
    if (sub === 'add' && args[1]) {
      guildData.moderation.badwords.push(args.slice(1).join(' ').toLowerCase());
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Ajouté.')] });
    }
    if (sub === 'del' && args[1]) {
      guildData.moderation.badwords = guildData.moderation.badwords.filter(w => w !== args.slice(1).join(' ').toLowerCase());
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Retiré.')] });
    }
    if (sub === 'list') {
      return message.reply({ embeds: [baseEmbed('info').setTitle('Mots interdits').setDescription(guildData.moderation.badwords.join(', ') || '*Aucun*')] });
    }
    message.reply({ embeds: [errorEmbed('Usage : `+badwords <add|del|list>`')] });
  },
};