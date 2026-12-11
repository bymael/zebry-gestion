const {
  PermissionFlagsBits, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const EmbedTemplate = require('../../database/models/EmbedTemplate');
const config = require('../../../config.json');

module.exports = {
  name: 'embedbuilder',
  aliases: ['eb'],
  description: 'Générateur d\'embed interactif',
  permissions: [PermissionFlagsBits.ManageMessages],
  async execute(client, message, args) {
    let data = {
      title: 'Mon embed',
      description: 'Clique sur les boutons pour modifier !',
      color: config.colors.primary,
      footer: '',
      image: '',
      thumbnail: '',
      author: '',
      fields: [],
    };

    if (args[0] === 'load' && args[1]) {
      const tpl = await EmbedTemplate.findOne({ guildId: message.guild.id, name: args[1] });
      if (!tpl) return message.reply('❌ Template introuvable.');
      data = { ...tpl.data };
    }

    const render = (d) => {
      const e = new EmbedBuilder().setDescription(d.description || '\u200b').setColor(d.color || config.colors.primary);
      if (d.title) e.setTitle(d.title);
      if (d.footer) e.setFooter({ text: d.footer });
      if (d.image) e.setImage(d.image);
      if (d.thumbnail) e.setThumbnail(d.thumbnail);
      if (d.author) e.setAuthor({ name: d.author, iconURL: d.authorIcon || null });
      if (d.fields?.length) e.addFields(d.fields);
      return e;
    };

    const rows = [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('eb_title').setLabel('Titre').setEmoji('📝').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_desc').setLabel('Description').setEmoji('📄').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_color').setLabel('Couleur').setEmoji('🎨').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_footer').setLabel('Footer').setEmoji('🔻').setStyle(ButtonStyle.Secondary),
      ),
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('eb_image').setLabel('Image').setEmoji('🖼️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_thumb').setLabel('Thumb').setEmoji('🖼️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_author').setLabel('Auteur').setEmoji('👤').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('eb_addfield').setLabel('Champ').setEmoji('➕').setStyle(ButtonStyle.Secondary),
      ),
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('eb_send').setLabel('Envoyer').setEmoji('📤').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('eb_save').setLabel('Sauvegarder').setEmoji('💾').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('eb_close').setLabel('Fermer').setEmoji('❌').setStyle(ButtonStyle.Danger),
      ),
    ];

    const msg = await message.channel.send({ embeds: [render(data)], components: rows });
    client.embedSessions.set(msg.id, { data });
    setTimeout(() => {
      if (client.embedSessions.has(msg.id)) {
        client.embedSessions.delete(msg.id);
        msg.edit({ components: [] }).catch(() => {});
      }
    }, 1800000);
  },
};