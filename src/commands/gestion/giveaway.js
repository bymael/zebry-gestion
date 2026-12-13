const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { baseEmbed, errorEmbed } = require('../../utils/embed');
const Giveaway = require('../../database/models/Giveaway');
const ms = require('ms');
const config = require('../../../config.json');

module.exports = {
  name: 'giveaway',
  description: 'Lance un giveaway persistant',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args) {
    const duration = ms(args[0]);
    const prize = args.slice(1).join(' ');
    if (!duration || !prize) return message.reply({ embeds: [errorEmbed('Usage : `+giveaway <durée> <prix>`')] });

    const endAt = new Date(Date.now() + duration);
    const embed = new EmbedBuilder().setColor(config.colors.primary)
      .setTitle('🎉 GIVEAWAY')
      .setDescription(`**Prix :** ${prize}\n**Fin :** <t:${Math.floor(endAt.getTime() / 1000)}:R>\n\nRéagis avec 🎉 !`);

    const msg = await message.channel.send({ embeds: [embed] });
    await msg.react('🎉');

    await Giveaway.create({
      guildId: message.guild.id,
      channelId: message.channel.id,
      messageId: msg.id,
      prize,
      hostId: message.author.id,
      endAt,
    });

    message.reply({ embeds: [baseEmbed('success').setDescription(`Giveaway lancé pour **${prize}** !`)] });
  },
};