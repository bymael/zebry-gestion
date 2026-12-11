const { errorEmbed, successEmbed, baseEmbed } = require('../../utils/embed');
const GlobalConfig = require('../../database/models/GlobalConfig');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'owner',
  description: 'Gère les owners du bot',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const sub = args[0];
    if (!sub) {
      const doc = await GlobalConfig.findOne({ key: 'owners' });
      return message.reply({ embeds: [baseEmbed('info').setTitle('Owners').setDescription((doc?.value || []).map(o => `<@${o}>`).join('\n') || 'Aucun')] });
    }
    const target = message.mentions.users.first() || await client.users.fetch(args[1]).catch(() => null);
    if (!target) return message.reply({ embeds: [errorEmbed('Membre introuvable.')] });
    let doc = await GlobalConfig.findOne({ key: 'owners' });
    if (!doc) doc = await GlobalConfig.create({ key: 'owners', value: [] });
    if (sub === 'add') { if (!doc.value.includes(target.id)) doc.value.push(target.id); }
    else if (sub === 'remove') doc.value = doc.value.filter(o => o !== target.id);
    else return message.reply({ embeds: [errorEmbed('Usage : `+owner <add|remove> <membre>`')] });
    await doc.save();
    message.reply({ embeds: [successEmbed('OK.')] });
  },
};