const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const Giveaway = require('../../database/models/Giveaway');

module.exports = {
  name: 'reroll',
  description: 'Rejoue le dernier giveaway',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message) {
    const giveaway = await Giveaway.findOne({ guildId: message.guild.id, ended: true }).sort({ endAt: -1 });
    if (!giveaway) return message.reply({ embeds: [errorEmbed('Aucun giveaway terminé.')] });
    const channel = client.channels.cache.get(giveaway.channelId);
    const msg = await channel?.messages.fetch(giveaway.messageId).catch(() => null);
    if (!msg) return message.reply({ embeds: [errorEmbed('Message introuvable.')] });
    const reaction = msg.reactions.cache.get('🎉');
    const users = await reaction?.users.fetch().catch(() => null);
    const participants = users ? users.filter(u => !u.bot) : new Map();
    if (!participants.size) return message.reply({ embeds: [errorEmbed('Aucun participant.')] });
    const winner = participants.random();
    giveaway.winners = [winner.id];
    await giveaway.save();
    message.reply({ embeds: [baseEmbed('success').setDescription(`🎉 Nouveau gagnant : ${winner} pour **${giveaway.prize}** !`)] });
  },
};