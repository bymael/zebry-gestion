const { 
  EmbedBuilder, 
  ActionRowBuilder, 
  StringSelectMenuBuilder, 
  StringSelectMenuOptionBuilder,
  ComponentType
} = require('discord.js');

module.exports = {
  name: 'help',
  aliases: ['aide', 'h'],
  description: 'Affiche l\'aide du bot',
  usage: '[commande]',
  async execute(client, message, args, guildData) {
    const prefix = guildData.prefix || '+';

    // 1. Définition des catégories (nom affiché => valeur interne)
    const categories = {
      "Utilitaire": "utilitaire",
      "Modération": "moderation",
      "Paramètres de modération": "modconfig",
      "Antiraid": "antiraid",
      "Gestion du serveur": "gestion",
      "Configuration du serveur": "config",
      "Logs": "logs",
      "Contrôle du bot": "botcontrol"
    };

    // 2. Fonction pour générer l'embed selon la catégorie
    const generateEmbed = (categoryKey) => {
      // Récupère le nom propre de la catégorie à partir de la clé
      const categoryName = Object.keys(categories).find(key => categories[key] === categoryKey) || "Utilitaire";
      
      // Filtre les commandes du bot selon la catégorie
      const commands = client.commands.filter(cmd => cmd.category === categoryKey);

      // Construit la description avec le texte en italique EXACT
      let description = "*Les paramètres peuvent être des noms, des mentions, ou des IDs*\n";
      description += "*Si ce ne sont pas des mentions ils doivent être séparés par* `,,`\n\n";

      if (commands.size === 0) {
        description += "Aucune commande dans cette catégorie pour le moment.";
      } else {
        // Trie par ordre alphabétique
        const sortedCommands = Array.from(commands.values()).sort((a, b) => a.name.localeCompare(b.name));
        
        sortedCommands.forEach(cmd => {
          const usage = cmd.usage ? ` ${cmd.usage}` : '';
          description += `**${prefix}${cmd.name}${usage}**\n`;
          description += `${cmd.description || 'Aucune description'}\n\n`;
        });
      }

      // Création de l'embed avec le design exact (Rouge, pas de timestamp)
      return new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle(categoryName)
        .setDescription(description.trim())
        .setFooter({ 
          text: `Zebry Gestion • Préfixe actuel : ${prefix}`, 
          iconURL: client.user.displayAvatarURL() 
        });
    };

    // 3. Création du menu déroulant (StringSelectMenu)
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category_select')
      .setPlaceholder('Sélectionnez une catégorie')
      .addOptions(
        Object.entries(categories).map(([name, value]) => 
          new StringSelectMenuOptionBuilder()
            .setLabel(name)
            .setValue(value)
        )
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    // 4. Envoi du message initial (Utilitaire par défaut)
    const helpMessage = await message.reply({
      embeds: [generateEmbed('utilitaire')],
      components: [row]
    });

    // 5. Collector pour gérer la navigation (réservé à l'auteur)
    const collector = helpMessage.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 120000 // 2 minutes
    });

    collector.on('collect', async interaction => {
      // Vérification que c'est bien l'auteur qui clique
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ 
          content: '❌ Seul l\'auteur de la commande peut utiliser ce menu.', 
          ephemeral: true 
        });
      }

      // Met à jour l'embed avec la catégorie choisie
      await interaction.update({
        embeds: [generateEmbed(interaction.values[0])]
      });
    });

    // Optionnel : Désactiver le menu à la fin du temps imparti
    collector.on('end', () => {
      const disabledRow = new ActionRowBuilder().addComponents(
        StringSelectMenuBuilder.from(selectMenu).setDisabled(true)
      );
      helpMessage.edit({ components: [disabledRow] }).catch(() => {});
    });
  },
};
