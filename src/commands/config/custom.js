const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'custom',
  description: 'Commandes personnalisées',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (sub === 'add') {
      const name = args[1];
      const response = args.slice(2).join(' ');
      if (!name || !response) return message.reply({ embeds: [errorEmbed('Usage : `+custom add <nom> <réponse>`')] });
      if (guildData.customCommands.find(c => c.name === name)) return message.reply({ embeds: [errorEmbed('Existe déjà.')] });
      guildData.customCommands.push({ name, response });
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`\`${guildData.prefix}${name}\` créée.`)] });
    }
    if (sub === 'edit') {
      const cmd = guildData.customCommands.find(c => c.name === args[1]);
      if (!cmd) return message.reply({ embeds: [errorEmbed('Introuvable.')] });
      cmd.response = args.slice(2).join(' ');
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Modifiée.')] });
    }
    if (sub === 'delete' || sub === 'del') {
      const before = guildData.customCommands.length;
      guildData.customCommands = guildData.customCommands.filter(c => c.name !== args[1]);
      await guildData.save();
      if (guildData.customCommands.length === before) return message.reply({ embeds: [errorEmbed('Introuvable.')] });
      return message.reply({ embeds: [successEmbed('Supprimée.')] });
    }
    if (sub === 'list' || !sub) {
      if (!guildData.customCommands.length) return message.reply({ embeds: [errorEmbed('Aucune.')] });
      return message.reply({ embeds: [baseEmbed('info').setTitle('Commandes custom').setDescription(
        guildData.customCommands.map(c => `• \`${guildData.prefix}${c.name}\``).join('\n')
      )] });
    }
    if (sub === 'clear') {
      guildData.customCommands = [];
      await guildData.save();
      return message.reply({ embeds: [successEmbed('Tout supprimé.')] });
    }
    message.reply({ embeds: [errorEmbed('Usage : `+custom <add|edit|delete|list|clear>`')] });
  },
};