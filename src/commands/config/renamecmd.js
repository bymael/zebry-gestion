const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'renamecmd',
  aliases: ['alias', 'customcmdname'],
  description: 'Renomme une commande pour ce serveur',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (!sub || sub === 'list') {
      const aliases = guildData.customAliases || new Map();
      if (aliases.size === 0) {
        return message.reply({ embeds: [baseEmbed('info').setTitle('Renommages').setDescription('Aucun renommage personnalisé.')] });
      }
      const list = [...aliases.entries()].map(([alias, cmd]) => `• \`${guildData.prefix}${alias}\` → \`${cmd}\``).join('\n');
      return message.reply({ embeds: [baseEmbed('info').setTitle('🔀 Renommages personnalisés').setDescription(list)] });
    }

    if (sub === 'reset') {
      const alias = args[1];
      if (!alias) return message.reply({ embeds: [errorEmbed('Usage : `+renamecmd reset <nom>`')] });
      if (!guildData.customAliases.has(alias)) {
        return message.reply({ embeds: [errorEmbed('Ce renommage n\'existe pas.')] });
      }
      guildData.customAliases.delete(alias);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Renommage \`${alias}\` supprimé.`)] });
    }

    if (sub === 'resetall') {
      guildData.customAliases = new Map();
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Tous les renommages supprimés.')] });
    }

    // +renamecmd <ancienne> <nouvelle>
    const original = args[0];
    const alias = args[1];

    if (!original || !alias) {
      return message.reply({ embeds: [errorEmbed('Usage : `+renamecmd <commande> <nouveau_nom>`\nEx : `+renamecmd ban bannir`')] });
    }

    // Vérifie que la commande existe
    const command = client.commands.get(original) || client.commands.get(client.aliases.get(original));
    if (!command) {
      return message.reply({ embeds: [errorEmbed(`Commande \`${original}\` introuvable.`)] });
    }

    // Vérifie que le nouveau nom ne collide pas avec une commande existante
    if (client.commands.has(alias) || client.aliases.has(alias)) {
      return message.reply({ embeds: [errorEmbed(`Le nom \`${alias}\` est déjà pris par une commande existante.`)] });
    }

    // Vérifie que l'alias n'existe pas déjà
    if (guildData.customAliases.has(alias)) {
      return message.reply({ embeds: [errorEmbed(`Le renommage \`${alias}\` existe déjà.`)] });
    }

    // Ajoute le renommage
    guildData.customAliases.set(alias, command.name);
    await guildData.save();

    message.reply({
      embeds: [successEmbed(`✅ Commande \`${original}\` renommée en \`${alias}\`\nUtilise maintenant \`${guildData.prefix}${alias}\``)],
    });
  },
};