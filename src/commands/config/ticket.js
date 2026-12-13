const { PermissionFlagsBits, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const config = require('../../../config.json');

module.exports = {
  name: 'ticket',
  aliases: ['tickets'],
  description: 'Configure les tickets',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (sub === 'setup') {
      if (!guildData.tickets.categoryId) return message.reply({ embeds: [errorEmbed('Configure `+ticket category #cat`')] });
      guildData.tickets.enabled = true;
      await guildData.save();

      const embed = new EmbedBuilder().setColor(config.colors.primary)
        .setTitle('🎫 Support')
        .setDescription('Clique sur le bouton ci-dessous pour ouvrir un ticket.');

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_open').setLabel('Ouvrir un ticket').setEmoji('🎫').setStyle(ButtonStyle.Primary)
      );

      const sent = await message.channel.send({ embeds: [embed], components: [row] });
      guildData.tickets.panelMessageId = sent.id;
      guildData.tickets.panelChannelId = message.channel.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Panel créé !')] });
    }

    if (sub === 'category') {
      const cat = message.mentions.channels.first();
      if (!cat || cat.type !== ChannelType.GuildCategory) return message.reply({ embeds: [errorEmbed('Mentionne une catégorie.')] });
      guildData.tickets.categoryId = cat.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Catégorie : ${cat}`)] });
    }

    if (sub === 'support') {
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [errorEmbed('Mentionne un rôle.')] });
      guildData.tickets.supportRoleId = role.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Support : ${role}`)] });
    }

    if (sub === 'logs') {
      const ch = message.mentions.channels.first();
      if (!ch) return message.reply({ embeds: [errorEmbed('Mentionne un salon.')] });
      guildData.tickets.logChannelId = ch.id;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Logs : ${ch}`)] });
    }

    if (sub === 'max') {
      const n = parseInt(args[1]);
      if (!n || n < 1 || n > 10) return message.reply({ embeds: [errorEmbed('Entre 1 et 10.')] });
      guildData.tickets.maxOpenPerUser = n;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Max : ${n}`)] });
    }

    if (sub === 'modmail') {
      if (args[1] === 'on') {
        if (!guildData.tickets.modmailCategoryId) return message.reply({ embeds: [errorEmbed('Configure `+ticket modmail category #cat`')] });
        guildData.tickets.modmailEnabled = true;
        await guildData.save();
        return message.reply({ embeds: [successEmbed('Modmail activé.')] });
      }
      if (args[1] === 'off') {
        guildData.tickets.modmailEnabled = false;
        await guildData.save();
        return message.reply({ embeds: [successEmbed('Modmail désactivé.')] });
      }
      if (args[1] === 'category') {
        const cat = message.mentions.channels.first();
        if (!cat || cat.type !== ChannelType.GuildCategory) return;
        guildData.tickets.modmailCategoryId = cat.id;
        await guildData.save();
        return message.reply({ embeds: [successEmbed(`Catégorie modmail : ${cat}`)] });
      }
      if (args[1] === 'logs') {
        const ch = message.mentions.channels.first();
        if (!ch) return;
        guildData.tickets.modmailLogChannelId = ch.id;
        await guildData.save();
        return message.reply({ embeds: [successEmbed(`Logs modmail : ${ch}`)] });
      }
    }

    if (sub === 'info' || !sub) {
      const embed = baseEmbed('info').setTitle('🎫 Configuration tickets').addFields(
        { name: 'Activé', value: guildData.tickets.enabled ? '✅' : '❌', inline: true },
        { name: 'Catégorie', value: guildData.tickets.categoryId ? `<#${guildData.tickets.categoryId}>` : '❌', inline: true },
        { name: 'Support', value: guildData.tickets.supportRoleId ? `<@&${guildData.tickets.supportRoleId}>` : '❌', inline: true },
        { name: 'Logs', value: guildData.tickets.logChannelId ? `<#${guildData.tickets.logChannelId}>` : '❌', inline: true },
        { name: 'Max/user', value: `${guildData.tickets.maxOpenPerUser}`, inline: true },
        { name: 'Modmail', value: guildData.tickets.modmailEnabled ? '✅' : '❌', inline: true }
      );
      return message.reply({ embeds: [embed] });
    }

    message.reply({ embeds: [errorEmbed('Sous-commande inconnue. `+ticket info`')] });
  },
};