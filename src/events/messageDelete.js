const Guild = require('../database/models/Guild');
const { baseEmbed } = require('../utils/embed');

module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild || message.author?.bot) return;

    client.snipeCache.set(message.channel.id, {
      content: message.content,
      author: message.author,
      createdAt: new Date(),
    });

    const guildData = await Guild.findOne({ guildId: message.guild.id });
    if (!guildData?.logs?.messagelog?.enabled) return;
    const ch = message.guild.channels.cache.get(guildData.logs.messagelog.channelId);
    if (!ch) return;

    ch.send({
      embeds: [baseEmbed('error')
        .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
        .setDescription(`🗑️ Message supprimé dans ${message.channel}\n\n${message.content?.slice(0, 1900) || '*Sans texte*'}`)
        .setTimestamp()],
    }).catch(() => {});
  },
};