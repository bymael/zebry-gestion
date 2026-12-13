const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');
const { ActivityType } = require('discord.js');
const GlobalConfig = require('../../database/models/GlobalConfig');

const ACTIVITY_MAP = {
  playto: ActivityType.Playing,
  listen: ActivityType.Listening,
  watch: ActivityType.Watching,
  compet: ActivityType.Competing,
  stream: ActivityType.Streaming,
};

module.exports = {
  name: 'playto',
  aliases: ['listen', 'watch', 'compet', 'stream'],
  description: 'Change l\'activité du bot',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const cmd = message.content.slice(1).split(' ')[0].toLowerCase();
    const type = ACTIVITY_MAP[cmd] || ActivityType.Playing;
    const text = args.join(' ') || 'Zebry Dev 1.0';

    let url;
    if (type === ActivityType.Streaming) {
      const cfg = await GlobalConfig.findOne({ key: 'streamUrl' });
      url = cfg?.value || 'https://twitch.tv/zebrydev';
    }

    client.user.setActivity({ name: text, type, url });
    message.reply({ embeds: [successEmbed(`Activité : ${text}`)] });
  },
};