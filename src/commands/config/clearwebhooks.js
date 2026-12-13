const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embed');

module.exports = {
  name: "clearwebhooks",
  aliases: ["clear webhooks"],
  description: "Supprime tous les webhooks du serveur",
  permissions: [PermissionFlagsBits.ManageWebhooks],
  async execute(client, message) {
    const webhooks = await message.guild.fetchWebhooks();
    let deleted = 0;

    for (const wh of webhooks.values()) {
      try {
        await wh.delete("Commande clearwebhooks");
        deleted++;
      } catch (err) {
        // Ignore les erreurs si le bot ne peut pas supprimer un webhook spécifique
      }
    }

    message.reply({ embeds: [successEmbed(`**${deleted}** webhook(s) supprimé(s).`)] });
  },
};
