const { baseEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'suggestion',
  description: 'Poste une suggestion',
  async execute(client, message, args, guildData) {
    const text = args.join(' ');
    if (!text) return message.reply({ embeds: [errorEmbed('Usage : `+suggestion <message>`')] });
    const suggChannel = guildData.logs?.suggestionChannelId
      ? message.guild.channels.cache.get(guildData.logs.suggestionChannelId)
      : message.channel;
    const embed = baseEmbed('info')
      .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
      .setTitle('💡 Nouvelle suggestion')
      .setDescription(text)
      .setFooter({ text: `ID: ${message.author.id}` });
    const msg = await suggChannel.send({ embeds: [embed] });
    await msg.react('👍');
    await msg.react('👎');
    if (suggChannel.id !== message.channel.id) {
      message.reply({ embeds: [baseEmbed('success').setDescription(`Suggestion postée dans ${suggChannel}.`)] });
    }
  },
};