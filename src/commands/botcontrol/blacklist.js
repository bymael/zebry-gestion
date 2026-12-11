const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const GlobalConfig = require('../../database/models/GlobalConfig');
const { isBotOwner } = require('../../utils/permissions');

module.exports = {
  name: 'blacklist',
  aliases: ['bl'],
  description: 'Blacklist un utilisateur',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    let doc = await GlobalConfig.findOne({ key: 'blacklist' });
    if (!doc) doc = await GlobalConfig.create({ key: 'blacklist', value: [] });

    if (!args[0]) return message.reply({ embeds: [baseEmbed('info').setTitle('Blacklist').setDescription(doc.value.map(u => `<@${u}>`).join('\n') || 'Vide')] });

    if (args[0] === 'remove') {
      const t = message.mentions.users.first() || await client.users.fetch(args[1]).catch(() => null);
      if (!t) return;
      doc.value = doc.value.filter(o => o !== t.id);
      await doc.save();
      return message.reply({ embeds: [successEmbed(`${t.tag} retiré.`)] });
    }
    const target = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
    if (!target) return message.reply({ embeds: [errorEmbed('Utilisateur introuvable.')] });
    if (!doc.value.includes(target.id)) doc.value.push(target.id);
    await doc.save();
    message.reply({ embeds: [successEmbed(`${target.tag} blacklisté.`)] });
  },
};