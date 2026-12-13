const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'lbsuggestions',
  aliases: ['lb suggestions'],
  description: 'Top suggestions',
  async execute(client, message, guildData) {
    const channelId = guildData.logs?.suggestionChannelId;
    if (!channelId) return message.reply({ embeds: [baseEmbed('error').setDescription('Aucun salon de suggestions configuré.')] });
    const ch = message.guild.channels.cache.get(channelId);
    if (!ch) return message.reply({ embeds: [baseEmbed('error').setDescription('Salon introuvable.')] });
    const messages = await ch.messages.fetch({ limit: 50 });
    const suggestions = messages.filter(m => m.embeds[0]?.title === '💡 Nouvelle suggestion')
      .map(m => {
        const up = m.reactions.cache.get('👍')?.count - 1 || 0;
        const down = m.reactions.cache.get('👎')?.count - 1 || 0;
        return { message: m, score: up - down, up, down };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    if (!suggestions.length) return message.reply({ embeds: [baseEmbed('info').setDescription('Aucune suggestion.')] });
    const desc = suggestions.map((s, i) => `**${i + 1}.** ${s.message.embeds[0].description?.slice(0, 100)}…\n👍 ${s.up} | 👎 ${s.down} | Score : **${s.score}**`).join('\n\n');
    message.reply({ embeds: [baseEmbed('info').setTitle('🏆 Top suggestions').setDescription(desc.slice(0, 4000))] });
  },
};