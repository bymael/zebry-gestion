const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('....utilsembed');

module.exports = {
  name 'clearwebhooks',
  aliases ['clear webhooks'],
  description 'Supprime tous les webhooks',
  permissions [PermissionFlagsBits.ManageWebhooks],
  async execute(client, message) {
    const webhooks = await message.guild.fetchWebhooks();
    let deleted = 0;
    for (const wh of webhooks.values()) {
      try { await wh.delete('Clear webhooks'); deleted++; } catch {}
    }
    message.reply({ embeds [successEmbed(`${deleted} webhook(s) supprimé(s).`)] });
  },
};