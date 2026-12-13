const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'antitoken',
  description: 'Configure l\'antitoken',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const sub = args[0];
    const at = guildData.antiraid.antitoken;

    if (sub === 'on') { at.enabled = true; await guildData.save(); return message.reply({ embeds: [successEmbed('Antitoken activé.')] }); }
    if (sub === 'off') { at.enabled = false; await guildData.save(); return message.reply({ embeds: [successEmbed('Antitoken désactivé.')] }); }
    if (sub === 'lock') { at.lock = !at.lock; await guildData.save(); return message.reply({ embeds: [successEmbed(`Lock : ${at.lock}`)] }); }

    const [count, duration] = (sub || '').split('/');
    if (count && duration) {
      at.count = parseInt(count);
      at.duration = parseInt(duration);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Antitoken : ${count}/${duration}ms`)] });
    }

    message.reply({ embeds: [baseEmbed('info').setTitle('Antitoken').setDescription(
      `**Statut :** ${at.enabled ? '✅' : '❌'}\n**Sensibilité :** ${at.count}/${at.duration}ms\n**Lock :** ${at.lock ? '✅' : '❌'}\n\n` +
      '`+antitoken on/off`\n`+antitoken lock`\n`+antitoken <count>/<duration>`'
    )] });
  },
};