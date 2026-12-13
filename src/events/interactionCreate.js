const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ModalBuilder, TextInputBuilder, TextInputStyle,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
  UserSelectMenuBuilder,
} = require('discord.js');
const Guild = require('../database/models/Guild');
const Ticket = require('../database/models/Ticket');
const RoleMenu = require('../database/models/RoleMenu');
const TempVoc = require('../database/models/TempVoc');
const Captcha = require('../database/models/Captcha');
const EmbedTemplate = require('../database/models/EmbedTemplate');
const { createTicketChannel, closeTicket, setTicketStatus } = require('../utils/ticketUtils');
const config = require('../../config.json');

module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction) {
    // Vérifie si l'interaction vient d'un serveur
    if (!interaction.guild) return;

    // Charge la configuration du serveur
    const guildData = await Guild.findOne({ guildId: interaction.guild.id });
    if (!guildData) return;

    // ==========================================
    // ===== TICKETS =====
    // ==========================================
    if (interaction.isButton() && interaction.customId === 'ticket_open') {
      const existing = await Ticket.findOne({ guildId: interaction.guild.id, userId: interaction.user.id, status: 'open' });
      if (existing) return interaction.reply({ content: `Tu as déjà un ticket : <#${existing.channelId}>`, ephemeral: true });

      const modal = new ModalBuilder().setCustomId('ticket_modal').setTitle('Ouvrir un ticket');
      modal.addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('ticket_subject').setLabel('Sujet').setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('ticket_desc').setLabel('Description').setStyle(TextInputStyle.Paragraph).setMaxLength(1000).setRequired(true))
      );
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'ticket_modal') {
      await interaction.deferReply({ ephemeral: true });
      const subject = interaction.fields.getTextInputValue('ticket_subject');
      const desc = interaction.fields.getTextInputValue('ticket_desc');
      const result = await createTicketChannel(interaction.guild, interaction.user, guildData, 'ticket', subject);
      
      if (result.error) return interaction.editReply({ content: `❌ ${result.error}` });

      const welcome = new EmbedBuilder().setColor(config.colors.success)
        .setTitle(`🎫 Ticket #${result.ticket.number}`)
        .setDescription(`Bonjour ${interaction.user}.\n\n**Sujet :** ${subject}\n**Description :** ${desc}`)
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_claim').setLabel('Claim').setEmoji('🙋').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('ticket_close').setLabel('Fermer').setEmoji('🔒').setStyle(ButtonStyle.Danger)
      );

      await result.channel.send({
        content: guildData.tickets.supportRoleId ? `<@&${guildData.tickets.supportRoleId}>` : '',
        embeds: [welcome], 
        components: [row],
      });

      // Message supplémentaire hors embed
      await result.channel.send(`Bienvenue <@${interaction.user.id}> ! Un membre du staff va te répondre rapidement.`);

      interaction.editReply({ content: `✅ Ticket créé : ${result.channel}` });
    }

    if (interaction.isButton() && interaction.customId === 'ticket_claim') {
      const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
      if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });
      if (ticket.claimedBy) return interaction.reply({ content: `Déjà claim par <@${ticket.claimedBy}>`, ephemeral: true });
      
      ticket.claimedBy = interaction.user.id;
      await ticket.save();
      await setTicketStatus(interaction.channel, 'claimed');
      
      interaction.reply({ content: `🙋 Ticket claim par ${interaction.user}` });
    }

    if (interaction.isButton() && interaction.customId === 'ticket_close') {
      const modal = new ModalBuilder().setCustomId('ticket_close_modal').setTitle('Fermer le ticket');
      modal.addComponents(new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('close_reason').setLabel('Raison').setStyle(TextInputStyle.Paragraph).setMaxLength(500).setRequired(false)
      ));
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'ticket_close_modal') {
      await interaction.deferReply();
      const reason = interaction.fields.getTextInputValue('close_reason') || 'Aucune raison';
      await setTicketStatus(interaction.channel, 'closed');
      
      const result = await closeTicket(interaction.channel, interaction.user, reason);
      if (result.error) return interaction.editReply({ content: `❌ ${result.error}` });
      
      interaction.editReply({ content: '🔒 Ticket fermé. Suppression dans 5 secondes.' });
    }

    // ===== RATING TICKET =====
    if (interaction.isButton() && interaction.customId.startsWith('rate_')) {
      const stars = parseInt(interaction.customId.replace('rate_', ''));
      const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
      
      if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });
      if (ticket.rating) return interaction.reply({ content: '❌ Tu as déjà noté ce ticket.', ephemeral: true });

      ticket.rating = stars;
      ticket.ratedBy = interaction.user.id;
      await ticket.save();
      
      return interaction.reply({ content: `✅ Merci ! Tu as noté le support ${'⭐'.repeat(stars)}`, ephemeral: true });
    }

    // ==========================================
    // ===== ROLEMENU =====
    // ==========================================
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('rolemenu_select_')) {
      const menuId = interaction.customId.replace('rolemenu_select_', '');
      const menu = await RoleMenu.findById(menuId).catch(() => null);
      if (!menu) return interaction.reply({ content: '❌ Menu introuvable.', ephemeral: true });

      const valid = menu.options.map(o => o.roleId);
      const added = [], removed = [];

      for (const roleId of valid) {
        const role = interaction.guild.roles.cache.get(roleId);
        if (!role) continue;

        if (interaction.values.includes(roleId)) {
          if (!interaction.member.roles.cache.has(roleId)) {
            await interaction.member.roles.add(role).catch(() => {});
            added.push(role.name);
          }
        } else if (interaction.member.roles.cache.has(roleId)) {
          await interaction.member.roles.remove(role).catch(() => {});
          removed.push(role.name);
        }
      }

      const msg = [];
      if (added.length) msg.push(`✅ Ajouté(s) : ${added.join(', ')}`);
      if (removed.length) msg.push(`❌ Retiré(s) : ${removed.join(', ')}`);
      
      return interaction.reply({ content: msg.join('\n') || 'Aucun changement.', ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId.startsWith('rolemenu_btn_')) {
      const parts = interaction.customId.split('_');
      const roleId = parts[parts.length - 1];
      const role = interaction.guild.roles.cache.get(roleId);
      
      if (!role) return interaction.reply({ content: '❌ Rôle introuvable.', ephemeral: true });

      if (interaction.member.roles.cache.has(roleId)) {
        await interaction.member.roles.remove(role).catch(() => {});
        return interaction.reply({ content: `❌ Le rôle ${role.name} t'a été retiré.`, ephemeral: true });
      }
      
      await interaction.member.roles.add(role).catch(() => {});
      return interaction.reply({ content: `✅ Le rôle ${role.name} t'a été ajouté.`, ephemeral: true });
    }

    // ==========================================
    // ===== TEMPVOC =====
    // ==========================================
    if (interaction.isButton() && interaction.customId.startsWith('tempvoc_')) {
      const tempData = await TempVoc.findOne({ ownerId: interaction.user.id, guildId: interaction.guild.id });
      if (!tempData) return interaction.reply({ content: '❌ Tu n\'as pas de salon temporaire.', ephemeral: true });
      
      const channel = interaction.guild.channels.cache.get(tempData.channelId);
      if (!channel) {
        await TempVoc.deleteOne({ channelId: tempData.channelId });
        return interaction.reply({ content: '❌ Ton salon n\'existe plus.', ephemeral: true });
      }

      const action = interaction.customId.replace('tempvoc_', '');

      if (action === 'rename') {
        const modal = new ModalBuilder().setCustomId('tempvoc_rename_modal').setTitle('Renommer ton salon');
        modal.addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('name').setLabel('Nouveau nom').setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)
        ));
        return interaction.showModal(modal);
      }
      
      if (action === 'limit') {
        const modal = new ModalBuilder().setCustomId('tempvoc_limit_modal').setTitle('Limite de membres');
        modal.addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('limit').setLabel('Limite (0 = illimité)').setStyle(TextInputStyle.Short).setMaxLength(2).setRequired(true)
        ));
        return interaction.showModal(modal);
      }

      if (action === 'lock') {
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: false }).catch(() => {});
        return interaction.reply({ content: '🔒 Salon verrouillé.', ephemeral: true });
      }
      
      if (action === 'unlock') {
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: null }).catch(() => {});
        return interaction.reply({ content: '🔓 Salon déverrouillé.', ephemeral: true });
      }
      
      if (action === 'permit') {
        return interaction.reply({
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('tempvoc_permit_select').setPlaceholder('Membre à autoriser').setMaxValues(5))],
          ephemeral: true,
        });
      }
      
      if (action === 'reject') {
        return interaction.reply({
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('tempvoc_reject_select').setPlaceholder('Membre à expulser').setMaxValues(5))],
          ephemeral: true,
        });
      }
      
      if (action === 'claim') {
        tempData.ownerId = interaction.user.id;
        await tempData.save();
        return interaction.reply({ content: '👑 Tu es maintenant propriétaire de ce salon.', ephemeral: true });
      }
      
      if (action === 'delete') {
        await TempVoc.deleteOne({ channelId: channel.id });
        await channel.delete().catch(() => {});
        return interaction.reply({ content: '🗑️ Salon supprimé.', ephemeral: true });
      }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'tempvoc_rename_modal') {
      const t = await TempVoc.findOne({ ownerId: interaction.user.id, guildId: interaction.guild.id });
      if (!t) return interaction.reply({ content: '❌', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(t.channelId);
      if (!ch) return interaction.reply({ content: '❌', ephemeral: true });
      
      const name = interaction.fields.getTextInputValue('name').slice(0, 100);
      await ch.setName(name).catch(() => {});
      return interaction.reply({ content: `✅ Salon renommé : ${name}`, ephemeral: true });
    }

    if (interaction.isModalSubmit() && interaction.customId === 'tempvoc_limit_modal') {
      const t = await TempVoc.findOne({ ownerId: interaction.user.id, guildId: interaction.guild.id });
      if (!t) return interaction.reply({ content: '❌', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(t.channelId);
      if (!ch) return interaction.reply({ content: '❌', ephemeral: true });
      
      const limit = Math.max(0, Math.min(99, parseInt(interaction.fields.getTextInputValue('limit')) || 0));
      await ch.setUserLimit(limit).catch(() => {});
      return interaction.reply({ content: `✅ Limite définie à : ${limit === 0 ? 'illimitée' : limit}`, ephemeral: true });
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'tempvoc_permit_select') {
      const t = await TempVoc.findOne({ ownerId: interaction.user.id, guildId: interaction.guild.id });
      if (!t) return interaction.reply({ content: '❌', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(t.channelId);
      if (!ch) return interaction.reply({ content: '❌', ephemeral: true });
      
      for (const user of interaction.users.values()) {
        await ch.permissionOverwrites.edit(user.id, { Connect: true }).catch(() => {});
      }
      return interaction.reply({ content: `✅ ${interaction.users.size} membre(s) autorisé(s).`, ephemeral: true });
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'tempvoc_reject_select') {
      const t = await TempVoc.findOne({ ownerId: interaction.user.id, guildId: interaction.guild.id });
      if (!t) return interaction.reply({ content: '❌', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(t.channelId);
      if (!ch) return interaction.reply({ content: '❌', ephemeral: true });
      
      for (const user of interaction.users.values()) {
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        if (member?.voice?.channelId === ch.id) await member.voice.disconnect().catch(() => {});
        await ch.permissionOverwrites.edit(user.id, { Connect: false }).catch(() => {});
      }
      return interaction.reply({ content: `✅ ${interaction.users.size} membre(s) expulsé(s).`, ephemeral: true });
    }

    // ==========================================
    // ===== CAPTCHA =====
    // ==========================================
    if (interaction.isButton() && interaction.customId === 'captcha_verify') {
      const c = await Captcha.findOne({ guildId: interaction.guild.id, userId: interaction.user.id });
      if (c?.verified) return interaction.reply({ content: '✅ Tu es déjà vérifié.', ephemeral: true });

      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      await Captcha.findOneAndUpdate(
        { guildId: interaction.guild.id, userId: interaction.user.id },
        { code, verified: false },
        { upsert: true, new: true }
      );

      const modal = new ModalBuilder().setCustomId('captcha_modal').setTitle('Vérification');
      modal.addComponents(new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('code').setLabel(`Recopie ce code : ${code}`).setStyle(TextInputStyle.Short).setMinLength(6).setMaxLength(6).setRequired(true)
      ));
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'captcha_modal') {
      const c = await Captcha.findOne({ guildId: interaction.guild.id, userId: interaction.user.id });
      if (!c) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });
      
      if (interaction.fields.getTextInputValue('code').toUpperCase() !== c.code) {
        return interaction.reply({ content: '❌ Code incorrect. Réessaie.', ephemeral: true });
      }
      
      if (guildData.captcha.roleId) {
        await interaction.member.roles.add(guildData.captcha.roleId).catch(() => {});
      }
      c.verified = true;
      await c.save();
      
      return interaction.reply({ content: '✅ Vérification réussie !', ephemeral: true });
    }

    // ==========================================
    // ===== EMBED BUILDER =====
    // ==========================================
    if (interaction.isButton() && interaction.customId.startsWith('eb_')) {
      const session = client.embedSessions.get(interaction.message.id);
      if (!session) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });
      
      const action = interaction.customId.replace('eb_', '');
      const d = session.data;

      const render = () => {
        const e = new EmbedBuilder().setDescription(d.description || '\u200b').setColor(d.color || config.colors.primary);
        if (d.title) e.setTitle(d.title);
        if (d.footer) e.setFooter({ text: d.footer });
        if (d.image) e.setImage(d.image);
        if (d.thumbnail) e.setThumbnail(d.thumbnail);
        if (d.author) e.setAuthor({ name: d.author, iconURL: d.authorIcon || null });
        if (d.fields?.length) e.addFields(d.fields.slice(0, 25));
        return e;
      };

      if (action === 'close') {
        client.embedSessions.delete(interaction.message.id);
        await interaction.message.delete().catch(() => {});
        return;
      }
      
      if (action === 'send') {
        await interaction.channel.send({ embeds: [render()] });
        return interaction.reply({ content: '✅ Embed envoyé !', ephemeral: true });
      }
      
      if (action === 'save') {
        const modal = new ModalBuilder().setCustomId('eb_save_modal').setTitle('Nom du template');
        modal.addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('name').setLabel('Nom').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(50)
        ));
        return interaction.showModal(modal);
      }

      const modalBuilder = new ModalBuilder().setCustomId(`eb_modal_${action}`).setTitle('Modifier');
      
      if (action === 'title') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('Titre').setStyle(TextInputStyle.Short).setValue(d.title || '').setMaxLength(256)));
      else if (action === 'desc') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('Description').setStyle(TextInputStyle.Paragraph).setValue(d.description || '').setMaxLength(4000)));
      else if (action === 'color') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('Couleur Hex (#5865F2)').setStyle(TextInputStyle.Short).setValue(d.color || '').setMaxLength(7)));
      else if (action === 'footer') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('Footer').setStyle(TextInputStyle.Short).setValue(d.footer || '').setMaxLength(2048)));
      else if (action === 'image') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('URL de l\'image').setStyle(TextInputStyle.Short).setValue(d.image || '').setMaxLength(500)));
      else if (action === 'thumb') modalBuilder.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('URL de la miniature').setStyle(TextInputStyle.Short).setValue(d.thumbnail || '').setMaxLength(500)));
      else if (action === 'author') modalBuilder.addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('name').setLabel('Nom de l\'auteur').setStyle(TextInputStyle.Short).setValue(d.author || '').setMaxLength(256)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('icon').setLabel('URL de l\'icône').setStyle(TextInputStyle.Short).setValue(d.authorIcon || '').setMaxLength(500).setRequired(false))
      );
      else if (action === 'addfield') modalBuilder.addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('name').setLabel('Nom du champ').setStyle(TextInputStyle.Short).setMaxLength(256).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('value').setLabel('Valeur du champ').setStyle(TextInputStyle.Paragraph).setMaxLength(1024).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('inline').setLabel('Sur la même ligne ? (oui/non)').setStyle(TextInputStyle.Short).setValue('non').setMaxLength(3))
      );
      
      return interaction.showModal(modalBuilder);
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('eb_modal_')) {
      const session = client.embedSessions.get(interaction.message.id);
      if (!session) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });
      
      const action = interaction.customId.replace('eb_modal_', '');
      const d = session.data;

      if (action === 'title') d.title = interaction.fields.getTextInputValue('value');
      else if (action === 'desc') d.description = interaction.fields.getTextInputValue('value');
      else if (action === 'color') d.color = interaction.fields.getTextInputValue('value');
      else if (action === 'footer') d.footer = interaction.fields.getTextInputValue('value');
      else if (action === 'image') d.image = interaction.fields.getTextInputValue('value');
      else if (action === 'thumb') d.thumbnail = interaction.fields.getTextInputValue('value');
      else if (action === 'author') {
        d.author = interaction.fields.getTextInputValue('name');
        d.authorIcon = interaction.fields.getTextInputValue('icon');
      } else if (action === 'addfield') {
        if (!d.fields) d.fields = [];
        d.fields.push({
          name: interaction.fields.getTextInputValue('name'),
          value: interaction.fields.getTextInputValue('value'),
          inline: interaction.fields.getTextInputValue('inline').toLowerCase().startsWith('o'),
        });
      }

      const e = new EmbedBuilder().setDescription(d.description || '\u200b').setColor(d.color || config.colors.primary);
      if (d.title) e.setTitle(d.title);
      if (d.footer) e.setFooter({ text: d.footer });
      if (d.image) e.setImage(d.image);
      if (d.thumbnail) e.setThumbnail(d.thumbnail);
      if (d.author) e.setAuthor({ name: d.author, iconURL: d.authorIcon || null });
      if (d.fields?.length) e.addFields(d.fields.slice(0, 25));

      await interaction.message.edit({ embeds: [e] }).catch(() => {});
      return interaction.reply({ content: '✅ Embed mis à jour.', ephemeral: true });
    }

    if (interaction.isModalSubmit() && interaction.customId === 'eb_save_modal') {
      const session = client.embedSessions.get(interaction.message.id);
      if (!session) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });
      
      const name = interaction.fields.getTextInputValue('name');
      await EmbedTemplate.findOneAndUpdate(
        { guildId: interaction.guild.id, name },
        { data: session.data, createdBy: interaction.user.id },
        { upsert: true }
      );
      
      return interaction.reply({ content: `✅ Template \`${name}\` sauvegardé.`, ephemeral: true });
    }

    // ==========================================
    // ===== HELP PAGINATION (BOUTONS) =====
    // ==========================================
    if (interaction.isButton() && interaction.customId.startsWith('help_')) {
      const cache = client.helpCache.get(interaction.message.id);
      
      if (!cache) {
        return interaction.reply({ content: '❌ Menu expiré.', ephemeral: true });
      }
      
      // Vérifier que c'est bien l'auteur du message qui clique
      if (interaction.user.id !== cache.authorId) {
        return interaction.reply({ content: '❌ Ce menu ne t\'appartient pas.', ephemeral: true });
      }

      const action = interaction.customId;

      if (action === 'help_close') {
        client.helpCache.delete(interaction.message.id);
        return interaction.message.delete().catch(() => {});
      }

      if (action === 'help_prev' && cache.currentPage > 0) {
        cache.currentPage--;
      } else if (action === 'help_next' && cache.currentPage < cache.pages.length - 1) {
        cache.currentPage++;
      }

      // Mettre à jour les boutons (pour désactiver ◀️ ou ▶️ si on est au bout)
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('help_prev')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(cache.currentPage === 0),
        new ButtonBuilder()
          .setCustomId('help_close')
          .setEmoji('🗑️')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('help_next')
          .setEmoji('▶️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(cache.currentPage === cache.pages.length - 1)
      );

      // Mettre à jour le message avec la nouvelle page
      await interaction.update({ 
        embeds: [cache.pages[cache.currentPage]], 
        components: [row] 
      });
    }
  },
};
