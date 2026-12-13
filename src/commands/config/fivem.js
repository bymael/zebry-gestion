const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');
const fetch = require('node-fetch');

module.exports = {
  name: 'fivem',
  description: 'Configure le statut FiveM',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const sub = args[0];
    if (sub === 'setup') {
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errorEmbed('Mentionne un salon.')] });
      guildData.fivem = { channelId: channel.id, ip: args[1] || '127.0.0.1', port: args[2] || '30120' };
      await guildData.save();
      return message.reply({ embeds: [successEmbed('FiveM configuré.')] });
    }
    if (sub === 'status') {
      if (!guildData.fivem?.ip) return message.reply({ embeds: [errorEmbed('Configure d\'abord `+fivem setup #salon IP PORT`')] });
      try {
        const res = await fetch(`http://${guildData.fivem.ip}:${guildData.fivem.port}/players.json`);
        const players = await res.json();
        message.reply({ embeds: [successEmbed(`Joueurs en ligne : ${players.length}`)] });
      } catch {
        message.reply({ embeds: [errorEmbed('Serveur FiveM inaccessible.')] });
      }
    }
  },
};