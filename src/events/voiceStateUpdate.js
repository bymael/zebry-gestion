const Guild = require('../database/models/Guild');
const TempVoc = require('../database/models/TempVoc');
const { baseEmbed } = require('../utils/embed');
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, ChannelType } = require('discord.js');
const config = require('../../config.json');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(client, oldState, newState) {
    const guildData = await Guild.findOne({ guildId: newState.guild.id });
    if (!guildData) return;

    // Logs vocaux
    if (guildData.logs?.voicelog?.enabled) {
      const ch = newState.guild.channels.cache.get(guildData.logs.voicelog.channelId);
      if (ch) {
        if (!oldState.channel && newState.channel) {
          ch.send({ embeds: [baseEmbed('success').setDescription(`🔊 **${newState.member.user.tag}** a rejoint ${newState.channel}`)] }).catch(() => {});
        } else if (oldState.channel && !newState.channel) {
          ch.send({ embeds: [baseEmbed('error').setDescription(`🔇 **${oldState.member.user.tag}** a quitté ${oldState.channel}`)] }).catch(() => {});
        } else if (oldState.channelId !== newState.channelId) {
          ch.send({ embeds: [baseEmbed('info').setDescription(`↔️ **${newState.member.user.tag}** de ${oldState.channel} → ${newState.channel}`)] }).catch(() => {});
        }
      }
    }

    if (!guildData.tempvoc?.enabled) return;

    // Création tempvoc
    if (newState.channelId && newState.channelId === guildData.tempvoc.hubChannelId && newState.member && !newState.member.user.bot) {
      const member = newState.member;
      const name = (guildData.tempvoc.defaultName || '🔊 {user}').replace('{user}', member.user.username).slice(0, 100);

      const overwrites = [
        { id: member.id, allow: ['ManageChannels', 'MoveMembers', 'ViewChannel', 'Connect'] },
        { id: newState.guild.members.me.id, allow: ['ManageChannels', 'MoveMembers', 'ViewChannel', 'Connect'] },
      ];

      const newChannel = await newState.guild.channels.create({
        name,
        type: ChannelType.GuildVoice,
        parent: guildData.tempvoc.categoryId || newState.channel?.parentId,
        userLimit: guildData.tempvoc.defaultLimit || 0,
        permissionOverwrites: overwrites,
      }).catch(() => null);

      if (!newChannel) return;
      await member.voice.setChannel(newChannel).catch(() => {});
      await TempVoc.create({ guildId: newState.guild.id, channelId: newChannel.id, ownerId: member.id });

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('tempvoc_rename').setLabel('Renommer').setEmoji('✏️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('tempvoc_limit').setLabel('Limite').setEmoji('👥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('tempvoc_lock').setLabel('Lock').setEmoji('🔒').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('tempvoc_unlock').setLabel('Unlock').setEmoji('🔓').setStyle(ButtonStyle.Secondary),
      );
      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('tempvoc_permit').setLabel('Autoriser').setEmoji('✅').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('tempvoc_reject').setLabel('Expulser').setEmoji('❌').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('tempvoc_claim').setLabel('Claim').setEmoji('👑').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('tempvoc_delete').setLabel('Supprimer').setEmoji('🗑️').setStyle(ButtonStyle.Danger),
      );

      const panel = new EmbedBuilder().setColor(config.colors.primary)
        .setTitle('🔊 Ton salon temporaire')
        .setDescription(`Salon : ${newChannel}`);

      try {
        await member.send({ embeds: [panel], components: [row1, row2] });
      } catch {
        const hub = newState.guild.channels.cache.get(guildData.tempvoc.hubChannelId);
        if (hub?.isTextBased()) hub.send({ content: `${member}`, embeds: [panel], components: [row1, row2] }).catch(() => {});
      }
    }

    // Suppression tempvoc vide
    if (oldState.channelId && oldState.channelId !== newState.channelId) {
      const ch = oldState.guild.channels.cache.get(oldState.channelId);
      if (!ch) return;
      const tempData = await TempVoc.findOne({ channelId: oldState.channelId });
      if (!tempData) return;
      if (ch.members.size === 0) {
        await TempVoc.deleteOne({ channelId: oldState.channelId });
        await ch.delete().catch(() => {});
      }
    }
  },
};