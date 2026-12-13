const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');
const User = require('../../database/models/User');

module.exports = {
  name: 'ban',
  description: 'Bannit un membre',
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [errorEmbed('Mentionne un membre.')] });
    const reason = args.slice(1).join(' ') || 'Aucune raison';
    if (!member.bannable) return message.reply({ embeds: [errorEmbed('Impossible.')] });
    await member.ban({ reason });
    await User.findOneAndUpdate(
      { userId: member.id },
      { $push: { sanctions: { type: 'ban', reason, moderatorId: message.author.id, guildId: message.guild.id } } },
      { upsert: true }
    );
    message.reply({ embeds: [successEmbed(`**${member.user.tag}** banni. Raison : ${reason}`)] });
  },
};