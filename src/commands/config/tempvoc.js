const { PermissionFlagsBits, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const config = require('../../../config.json');

module.exports = {
  name: 'tempvoc',
  description: 'Configure les vocaux temporaires',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (sub === 'hub') {
      const ch = message.mentions.channels.first();
      if (!ch || ch.type !== ChannelType.GuildVoice) return message.reply({ embeds: [errorEmbed('Mentionne un vocal.')] });
      guildData.tempvoc.hubChannelId = ch.id;
      guildData.tempvoc.enabled = true;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Hub : ${ch}`)] });
    }

    if (sub === 'category') {
      const cat = message.mentions.channels.first();
      if (!cat || cat.type !== ChannelType.GuildCategory) return;
      guildData.tempvoc.categoryId = cat.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Catégorie : ${cat}`)] });
    }

    if (sub === 'name') {
      const name = args.slice(1).join(' ');
      if (!name) return;
      guildData.tempvoc.defaultName = name;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Nom : ${name}`)] });
    }

    if (sub === 'limit') {
      const n = parseInt(args[1]);
      if (isNaN(n) || n < 0 || n > 99) return;
      guildData.tempvoc.defaultLimit = n;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Limite : ${n === 0 ? 'illimité' : n}`)] });
    }

    if (sub === 'on' || sub === 'off') {
      guildData.tempvoc.enabled = sub === 'on';
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Tempvoc ${sub}.`)] });
    }

    if (sub === 'panel') {
      const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('🔊 Vocaux temporaires')
        .setDescription('Rejoins le salon hub pour créer ton salon vocal temporaire.\n\nEnsuite, tu recevras un panel en MP pour gérer ton salon.');

      return message.channel.send({ embeds: [embed] });
    }

    message.reply({ embeds: [baseEmbed('info').setTitle('Tempvoc').setDescription(
      '`+tempvoc hub #vocal`\n`+tempvoc category #catégorie`\n`+tempvoc name <nom>` ({user})\n`+tempvoc limit <n>`\n`+tempvoc panel`\n`+tempvoc on/off`'
    )] });
  },
};