const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'choose',
  description: 'Tirage au sort avec vérification vocale',
  async execute(client, message) {
    const candidates = message.mentions.users.map(u => u.id);
    if (candidates.length < 2) return message.reply({ embeds: [errorEmbed('Mentionne au moins 2 membres.')] });

    const valid = [];
    for (const id of candidates) {
      const member = await message.guild.members.fetch(id).catch(() => null);
      if (!member) continue;
      if (member.voice.channelId && !member.voice.mute && !member.voice.deaf) valid.push(member);
    }

    if (!valid.length) return message.reply({ embeds: [errorEmbed('Aucun candidat valide (vocal + non mute + casque).')] });

    const checkDelay = 3 * 60 * 1000;
    message.reply({ embeds: [baseEmbed('info').setDescription(`Tirage dans ${checkDelay / 60000} min. Restez en vocal !`)] });

    setTimeout(async () => {
      const stillValid = [];
      for (const member of valid) {
        const fresh = await message.guild.members.fetch(member.id).catch(() => null);
        if (fresh?.voice.channelId && !fresh.voice.mute && !fresh.voice.deaf) stillValid.push(fresh);
      }
      if (!stillValid.length) return message.channel.send({ embeds: [errorEmbed('Aucun candidat valide.')] });
      const winner = stillValid[Math.floor(Math.random() * stillValid.length)];
      message.channel.send({ embeds: [baseEmbed('success').setTitle('🎲 Tirage au sort').setDescription(`Gagnant : **${winner}**`)] });
    }, checkDelay);
  },
};