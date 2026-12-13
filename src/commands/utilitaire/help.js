const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
  name: 'help',
  aliases: ['aide', 'h'],
  description: 'Affiche la liste des commandes du bot',
  async execute(client, message, args, guildData) {
    const prefix = guildData.prefix || '+';
    
    // Récupérer toutes les commandes sauf botcontrol (réservé aux owners)
    const commands = Array.from(client.commands.values()).filter(c => c.category !== 'botcontrol');
    
    // Trier les commandes par catégorie puis par nom
    commands.sort((a, b) => {
      if (a.category === b.category) return a.name.localeCompare(b.name);
      return a.category.localeCompare(b.category);
    });

    // Découper en pages (6 commandes par page pour correspondre à l'image)
    const itemsPerPage = 6;
    const pages = [];
    for (let i = 0; i < commands.length; i += itemsPerPage) {
      const currentCommands = commands.slice(i, i + itemsPerPage);
      
      let description = currentCommands.map(cmd => {
        const usage = cmd.usage ? ` ${cmd.usage}` : '';
        return `**${prefix}${cmd.name}${usage}**\n${cmd.description || 'Aucune description'}`;
      }).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle('Commandes publiques')
        .setDescription(description)
        .setFooter({ text: config.footer });

      pages.push(embed);
    }

    if (pages.length === 0) {
      return message.reply("Aucune commande disponible.");
    }

    let currentPage = 0;

    // Créer les boutons de navigation
    const getButtons = (page) => {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('help_prev')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId('help_close')
          .setEmoji('🗑️')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('help_next')
          .setEmoji('▶️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === pages.length - 1)
      );
      return row;
    };

    // Envoyer le message
    const sent = await message.reply({ 
      embeds: [pages[currentPage]], 
      components: [getButtons(currentPage)] 
    });

    // Sauvegarder dans le cache pour la gestion des interactions
    client.helpCache.set(sent.id, {
      pages,
      currentPage,
      authorId: message.author.id
    });
  },
};
