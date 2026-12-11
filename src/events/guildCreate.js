const { baseEmbed } = require('../utils/embed');

module.exports = {
  name: 'guildCreate',
  async execute(client, guild) {
    console.log(`✅ Ajouté : ${guild.name} (${guild.id})`);
    const channel = guild.systemChannel;
    if (channel) {
      channel.send({
        embeds: [
          baseEmbed('primary')
            .setTitle(`🦓 Merci de m'avoir ajouté sur ${guild.name} !`)
            .setDescription(
              `Je suis **Zebry Gestion**, un bot multi-fonctions.\n\n` +
              `**Pour commencer :**\n` +
              `• \`+help\` — Toutes mes commandes\n` +
              `• \`+ticket setup\` — Système de tickets\n` +
              `• \`+antiraid info\` — Configuration antiraid\n` +
              `• \`+rolemenu create\` — Menu de rôles`
            ),
        ],
      }).catch(() => {});
    }
  },
};