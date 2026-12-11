const { baseEmbed, errorEmbed } = require('../../utils/embed');
const { PermissionFlagsBits } = require('discord.js');
const ms = require('ms');

module.exports = {
  name: 'giveaway',
  description: 'Lance un giveaway',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args) {
    const duration = ms(args[0]);
    const prize = args.slice(1).join(' ');
    if (!duration || !prize) return message.reply({ embeds: [errorEmbed('Usage : `+giveaway <durée> <prix>`')] });

    const endAt = Date.now() + duration;
    const embed = baseEmbed('info')
      .setTitle('🎉 GIVEAWAY')
      .setDescription(`**Prix :** ${prize}\n**Fin :** <t:${Math.floor(endAt / 1000)}:R>\n\nRéagis avec 🎉 !`);

    const msg = await message.channel.send({ embeds: [embed] });
    await msg.react('🎉');

    setTimeout(async () => {
      const fetched = await msg.fetch().catch(() => null);
      if (!fetched) return;
      const reaction = fetched.reactions.cache.get('🎉');
      const users = await reaction.users.fetch().catch(() => null);
      if (!users) return;
      const participants = users.filter(u => !u.bot);
      if (!participants.size) return msg.edit({ embeds: [baseEmbed('error').setTitle('Giveaway terminé').setDescription('Aucun participant.')] });
      const winner = participants.random();
      msg.edit({ embeds: [baseEmbed('success').setTitle('Giveaway terminé').setDescription(`Gagnant : ${winner}\nPrix : ${prize}`)] });
      message.channel.send(`🎉 Félicitations ${winner} ! Tu gagnes **${prize}**`);
    }, duration);
  },
};