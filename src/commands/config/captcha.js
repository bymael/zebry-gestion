const { PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const ms = require('ms');
const config = require('../../../config.json');

module.exports = {
  name: 'captcha',
  description: 'Configure le captcha',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (sub === 'on' || sub === 'off') {
      guildData.captcha.enabled = sub === 'on';
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Captcha ${sub}.`)] });
    }
    if (sub === 'role') {
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [errorEmbed('Mentionne un rôle.')] });
      guildData.captcha.roleId = role.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Rôle : ${role}`)] });
    }
    if (sub === 'channel') {
      const ch = message.mentions.channels.first();
      if (!ch) return message.reply({ embeds: [errorEmbed('Mentionne un salon.')] });
      guildData.captcha.verifyChannelId = ch.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Salon : ${ch}`)] });
    }
    if (sub === 'kickafter') {
      const d = ms(args[1] || '5m');
      if (!d) return message.reply({ embeds: [errorEmbed('Durée invalide.')] });
      guildData.captcha.kickAfter = d;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Kick après : ${args[1]}`)] });
    }
    if (sub === 'setup') {
      if (!guildData.captcha.roleId) return message.reply({ embeds: [errorEmbed('Configure le rôle.')] });
      if (!guildData.captcha.verifyChannelId) return message.reply({ embeds: [errorEmbed('Configure le salon.')] });
      guildData.captcha.enabled = true;
      await guildData.save();
      const ch = message.guild.channels.cache.get(guildData.captcha.verifyChannelId);
      if (!ch) return message.reply({ embeds: [errorEmbed('Salon introuvable.')] });

      const embed = new EmbedBuilder().setColor(config.colors.primary)
        .setTitle('🔐 Vérification')
        .setDescription('Clique pour te vérifier.');

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('captcha_verify').setLabel('Se vérifier').setEmoji('✅').setStyle(ButtonStyle.Success)
      );

      await ch.send({ embeds: [embed], components: [row] });
      return message.reply({ embeds: [successEmbed('Captcha configuré !')] });
    }

    message.reply({ embeds: [baseEmbed('info').setTitle('Captcha').setDescription(
      '`+captcha on/off`\n`+captcha role @role`\n`+captcha channel #salon`\n`+captcha kickafter 5m`\n`+captcha setup`'
    )] });
  },
};