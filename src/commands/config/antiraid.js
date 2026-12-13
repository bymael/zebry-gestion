const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const ms = require('ms');

module.exports = {
  name: 'antiraid',
  aliases: ['secur'],
  description: 'Configure l\'antiraid',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const sub = args[0];
    const at = guildData.antiraid;

    if (!sub || sub === 'info') {
      const embed = baseEmbed('info').setTitle('🛡️ Antiraid').addFields(
        { name: 'Antitoken', value: at.antitoken.enabled ? `✅ (${at.antitoken.count}/${at.antitoken.duration}ms)` : '❌', inline: true },
        { name: 'Antiupdate', value: at.antiupdate.enabled ? '✅' : '❌', inline: true },
        { name: 'Antichannel', value: at.antichannel.enabled ? '✅' : '❌', inline: true },
        { name: 'Antirole', value: at.antirole.enabled ? `✅ (${at.antirole.scope})` : '❌', inline: true },
        { name: 'Antiwebhook', value: at.antiwebhook.enabled ? '✅' : '❌', inline: true },
        { name: 'Antiban', value: at.antiban.enabled ? `✅ (${at.antiban.count}/${at.antiban.duration}ms)` : '❌', inline: true },
        { name: 'Antieveryone', value: at.antieveryone.enabled ? `✅ (${at.antieveryone.count}/${at.antieveryone.duration}ms)` : '❌', inline: true },
        { name: 'Antideco', value: at.antideco.enabled ? `✅ (${at.antideco.count}/${at.antideco.duration}ms)` : '❌', inline: true },
        { name: 'Punition', value: `\`${at.punish}\``, inline: true },
        { name: 'Whitelist', value: `${at.whitelist.length}`, inline: true }
      );
      return message.reply({ embeds: [embed] });
    }

    const modules = ['antiupdate', 'antichannel', 'antirole', 'antiwebhook', 'antiban', 'antieveryone', 'antideco', 'antitoken'];
    if (modules.includes(sub)) {
      const mode = args[1];
      if (mode === 'on' || mode === 'max') at[sub].enabled = true;
      else if (mode === 'off') at[sub].enabled = false;
      else if (sub === 'antitoken' && mode === 'lock') at[sub].lock = !at[sub].lock;
      else return message.reply({ embeds: [errorEmbed('Mode : on | max | off')] });
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${sub} : ${mode}`)] });
    }

    if (sub === 'sensi') {
      const mod = args[1];
      const [c, d] = (args[2] || '').split('/');
      if (!at[mod]) return message.reply({ embeds: [errorEmbed('Module invalide.')] });
      at[mod].count = parseInt(c);
      at[mod].duration = parseInt(d);
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`${mod} : ${c}/${d}ms`)] });
    }

    if (sub === 'punish' || sub === 'punition') {
      if (!['derank', 'kick', 'ban'].includes(args[1])) return message.reply({ embeds: [errorEmbed('derank | kick | ban')] });
      at.punish = args[1];
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Punition : ${args[1]}`)] });
    }

    if (sub === 'wl') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Mentionne un membre.')] });
      if (!at.whitelist.includes(target.id)) at.whitelist.push(target.id);
      await guildData.save();
      return message.reply({ embeds: [successEmbed('WL ajouté.')] });
    }

    if (sub === 'unwl') {
      const target = message.mentions.users.first();
      if (!target) return;
      at.whitelist = at.whitelist.filter(id => id !== target.id);
      await guildData.save();
      return message.reply({ embeds: [successEmbed('WL retiré.')] });
    }

    if (sub === 'creation') {
      const d = ms(args[1] || '0');
      at.creationLimit = d || 0;
      await guildData.save();
      return message.reply({ embeds: [successEmbed(`Creation limit : ${d ? args[1] : 'désactivé'}`)] });
    }

    message.reply({ embeds: [errorEmbed('Sous-commande inconnue.')] });
  },
};