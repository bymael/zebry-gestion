const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'rolemembers',
  description: 'Membres avec un rôle (avec IDs)',
  async execute(client, message, args) {
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) return message.reply({ embeds: [errorEmbed('Rôle introuvable.')] });
    const members = await message.guild.members.fetch();
    const withRole = members.filter(m => m.roles.cache.has(role.id));
    if (withRole.size === 0) return message.reply({ embeds: [baseEmbed('info').setDescription(`Aucun membre avec ${role}.`)] });
    const list = withRole.map(m => `• ${m.user.tag} (\`${m.id}\`)`).join('\n').slice(0, 4000);
    message.reply({ embeds: [baseEmbed('info').setTitle(`Membres avec ${role.name}`).setDescription(list)] });
  },
};