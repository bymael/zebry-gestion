const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const Giveaway = require('../../database/models/Giveaway');

module.exports = {
  name: 'endgiveaway',
  aliases: ['end giveaway'],
  description: 'Termine un giveaway',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args) {
    const giveaway = await Giveaway.findOne({ messageId: args[0], guildId: message.guild.id });
    if (!giveaway) return message.reply({ embeds: [errorEmbed('Giveaway introuvable.')] });
    await module.exports.endGiveaway(client, giveaway);
    message.reply({ embeds: [successEmbed('Giveaway terminé.')] });
  },
  async endGiveaway(client, giveaway) {
    const channel = client.channels.cache.get(giveaway.channelId);
    if (!channel) return;
    const msg = await channel.messages.fetch(giveaway.messageId).catch(() => null);
    if (!msg) return;
    const reaction = msg.reactions.cache.get('🎉');
    const users = await reaction?.users.fetch().catch(() => null);
    const participants = users ? users.filter(u => !u.bot) : new Map();
    if (!participants.size) {
      await msg.edit({ embeds: [baseEmbed('error').setTitle('Giveaway terminé').setDescription('Aucun participant.')] });
      giveaway.ended = true;
      await giveaway.save();
      return;
    }
    const winner = participants.random();
    giveaway.winners = [winner.id];
    giveaway.ended = true;
    await giveaway.save();
    await msg.edit({ embeds: [baseEmbed('success').setTitle('Giveaway terminé').setDescription(`Gagnant : ${winner}\nPrix : ${giveaway.prize}`)] });
    channel.send(`🎉 Félicitations ${winner} ! Tu gagnes **${giveaway.prize}**`);
  },
};