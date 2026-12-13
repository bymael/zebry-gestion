const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
  name: 'help',
  aliases: ['aide', 'h'],
  description: 'Affiche l\'aide du bot, d\'une catégorie ou d\'une commande',
  usage: '[module]',
  async execute(client, message, args, guildData) {
    const prefix = guildData.prefix || '+';
    
    // Récupérer toutes les commandes sauf botcontrol
    let commands = Array.from(client.commands.values()).filter(c => c.category !== 'botcontrol');
    
    // Si une commande spécifique est demandée
    if (args[0]) {
      const cmdName = args[0].toLowerCase();
      const cmd = client.commands.get(cmdName) || client.commands.get(client.aliases.get(cmdName));
      
      if (!cmd) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.colors.error).setDescription(`❌ La commande \`${cmdName}\` n'existe pas.`)] });
      }

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`Commande : ${prefix}${cmd.name}`)
        .setDescription(`**Description**\n${cmd.description || 'Aucune description'}\n\n**Utilisation**\n\`${prefix}${cmd.name} ${cmd.usage || ''}\`\n\n**Alias**\n${cmd.aliases ? cmd.aliases.map(a => `\`${a}\``).join(', ') : 'Aucun'}`)
        .setFooter({ text: config.footer });

      return message.reply({ embeds: [embed] });
    }

    // Trier les commandes par ordre alphabétique
    commands.sort((a, b) => a.name.localeCompare(b.name));

    // --- LOGIQUE DE PAGINATION OPTIMISÉE ---
    const pages = [];
    let currentDescription = '';
    const MAX_CHARS = 4000; // Limite de sécurité (Discord max = 4096)

    for (const cmd of commands) {
      const usage = cmd.usage ? ` ${cmd.usage}` : '';
      // On utilise un seul \n\n pour l'espacement, ce qui est plus compact
      const text = `**${prefix}${cmd.name}${usage}**\n${cmd.description || 'Aucune description'}\n\n`;
      
      // Si l'ajout de cette commande dépasse la limite, on crée une nouvelle page
      if (currentDescription.length + text.length > MAX_CHARS) {
        pages.push(currentDescription);
        currentDescription = ''; // On vide pour la page suivante
      }
      currentDescription += text;
    }
    
    // Ajouter la dernière page si elle n'est pas vide
    if (currentDescription.length > 0) {
      pages.push(currentDescription);
    }

    if (pages.length === 0) {
      return message.reply("Aucune commande disponible.");
    }

    let currentPage = 0;

    // Créer les boutons de navigation (◀️ et ▶️)
    const getButtons = (page) => {
      return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('help_prev')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId('help_next')
          .setEmoji('▶️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === pages.length - 1)
      );
    };

    // Créer l'embed de base
    const generateEmbed = (pageIndex) => {
      return new EmbedBuilder()
        .setColor(config.colors.primary)
        .setAuthor({ name: `🦓 ${config.botName}`, iconURL: client.user.displayAvatarURL() })
        .setTitle('Commandes publiques')
        .setDescription(pages[pageIndex])
        .setFooter({ text: config.footer });
    };

    // Envoyer le message
    const sent = await message.reply({ 
      embeds: [generateEmbed(currentPage)], 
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
