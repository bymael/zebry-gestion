const { baseEmbed, errorEmbed } = require('../../utils/embed');
const GlobalConfig = require('../../database/models/GlobalConfig');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: "blinfo",
  description: "Informations sur la blacklist d'un membre",
  category: "botcontrol",
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) {
      return message.reply({ embeds: [errorEmbed("Réservé aux owners.")] });
    }

    const target = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
    if (!target) {
      return message.reply({ embeds: [errorEmbed("Membre introuvable.")] });
    }

    const doc = await GlobalConfig.findOne({ key: "blacklist" });
    const isBl = doc?.value?.includes(target.id);
    
    const embed = baseEmbed("info")
      .setTitle(`Blacklist : ${target.tag}`)
      .addFields(
        { name: "ID", value: target.id, inline: true },
        { name: "Statut", value: isBl ? "🔴 Blacklisté" : "🟢 Non blacklisté", inline: true }
      );

    message.reply({ embeds: [embed] });
  },
};
