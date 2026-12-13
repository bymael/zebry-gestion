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

    // Découper en pages (6 commandes par page comme sur l'image)
    const itemsPerPage = 6;
    const pages = [];
    for (let i = 0; i < commands.length; i += itemsPerPage) {
      const currentCommands = commands.slice(i, i + itemsPerPage);
      
      // Formatage EXACT de l'image : **/commande <args>** \n Description
      let description = currentCommands.map(cmd => {
        const usage = cmd.usage ? ` ${cmd.usage}` : '';
        return `**${prefix}${cmd.name}${usage}**\n${cmd.description || 'Aucune description'}`;
      }).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary) // Couleur de la bordure
        .setAuthor({ name: `🦓 ${config.botName}`, iconURL: client.user.displayAvatarURL() })
        .setTitle('Commandes publiques')
        .setDescription(description)
        .setFooter({ text: config.footer });

      pages.push(embed);
    }

    if (pages.length === 0) {
      return message.reply("Aucune commande disponible.");
    }

    let currentPage = 0;

    // Créer les boutons de navigation (◀️ et ▶️ comme sur l'image)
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
