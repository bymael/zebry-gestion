const { ChannelType, PermissionsBitField, EmbedBuilder } = require('discord.js');
const Ticket = require('../database/models/Ticket');
const Guild = require('../database/models/Guild');
const config = require('../../config.json');

async function createTicketChannel(guild, user, guildData, type = 'ticket', subject = 'Sans sujet') {
  const isModmail = type === 'modmail';
  const categoryId = isModmail ? guildData.tickets.modmailCategoryId : guildData.tickets.categoryId;
  const counter = isModmail ? guildData.tickets.modmailCounter : guildData.tickets.counter;
  const supportRole = guildData.tickets.supportRoleId;

  const newNumber = (counter || 0) + 1;
  const statusPrefix = isModmail ? 'modmail' : 'non-claim';
  const channelName = `${statusPrefix}-${newNumber}-${user.username}`.slice(0, 100);

  if (!isModmail) {
    const openCount = await Ticket.countDocuments({ guildId: guild.id, userId: user.id, status: 'open' });
    if (openCount >= (guildData.tickets.maxOpenPerUser || 3)) {
      return { error: `Tu as déjà ${openCount} ticket(s) ouvert(s).` };
    }
  }

  const overwrites = [
    { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
    {
      id: user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AttachFiles,
      ],
    },
    {
      id: guild.members.me.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ManageChannels,
        PermissionsBitField.Flags.ManageMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
  ];

  if (supportRole) {
    overwrites.push({
      id: supportRole,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    });
  }

  const channel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: categoryId || null,
    permissionOverwrites: overwrites,
    topic: `Ticket de ${user.tag} — ${subject}`.slice(0, 1024),
  });

  const ticket = await Ticket.create({
    guildId: guild.id,
    channelId: channel.id,
    userId: user.id,
    type,
    number: newNumber,
    subject,
    participants: [user.id],
  });

  if (isModmail) guildData.tickets.modmailCounter = newNumber;
  else guildData.tickets.counter = newNumber;
  await guildData.save();

  return { channel, ticket };
}

async function setTicketStatus(channel, status) {
  const ticket = await Ticket.findOne({ channelId: channel.id });
  if (!ticket) return;
  const statusMap = { open: 'non-claim', claimed: 'claim', closed: 'close' };
  const prefix = statusMap[status] || 'non-claim';
  const currentName = channel.name;
  const parts = currentName.split('-');
  const newName = `${prefix}-${parts.slice(1).join('-')}`;
  await channel.setName(newName).catch(() => {});
}

async function closeTicket(channel, closedBy, reason = 'Aucune raison') {
  const ticket = await Ticket.findOne({ channelId: channel.id });
  if (!ticket) return { error: 'Ticket introuvable.' };
  if (ticket.status === 'closed') return { error: 'Déjà fermé.' };

  ticket.status = 'closed';
  ticket.closedAt = new Date();

  const messages = await channel.messages.fetch({ limit: 100 }).catch(() => null);
  let transcript = '';
  if (messages) {
    transcript = [...messages.values()]
      .reverse()
      .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '[embed/fichier]'}`)
      .join('\n');
    ticket.transcript = transcript;
  }
  await ticket.save();

  const guildData = await Guild.findOne({ guildId: channel.guild.id });
  const logChannelId = ticket.type === 'modmail'
    ? guildData.tickets.modmailLogChannelId
    : guildData.tickets.logChannelId;

  if (logChannelId) {
    const logCh = channel.guild.channels.cache.get(logChannelId);
    if (logCh) {
      const embed = new EmbedBuilder()
        .setColor(config.colors.error)
        .setTitle(`🎫 Ticket #${ticket.number} fermé`)
        .addFields(
          { name: 'Utilisateur', value: `<@${ticket.userId}>`, inline: true },
          { name: 'Fermé par', value: closedBy.tag, inline: true },
          { name: 'Type', value: ticket.type, inline: true },
          { name: 'Sujet', value: ticket.subject },
          { name: 'Raison', value: reason },
        )
        .setFooter({ text: config.footer })
        .setTimestamp();
      await logCh.send({ embeds: [embed] });
      if (transcript) {
        const buffer = Buffer.from(transcript, 'utf-8');
        await logCh.send({ files: [{ attachment: buffer, name: `ticket-${ticket.number}.txt` }] });
      }
    }
  }

  // Envoie la demande d'évaluation
  try {
    const user = await channel.guild.members.fetch(ticket.userId);
    if (user) {
      const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
      const row = new ActionRowBuilder().addComponents(
        ...[1, 2, 3, 4, 5].map(i =>
          new ButtonBuilder().setCustomId(`rate_${i}`).setLabel('⭐'.repeat(i)).setStyle(ButtonStyle.Secondary)
        )
      );
      await user.send({
        content: `⭐ Ton ticket #${ticket.number} est fermé. Évalue le support :`,
        components: [row],
      }).catch(() => {});
    }
  } catch {}

  setTimeout(() => channel.delete().catch(() => {}), 5000);
  return { success: true, ticket };
}

module.exports = { createTicketChannel, closeTicket, setTicketStatus };