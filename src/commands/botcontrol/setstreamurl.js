const { successEmbed, errorEmbed } = require('../../utils/embed');
const { isBotOwner } = require('../../utils/permissions');
const GlobalConfig = require('../../database/models/GlobalConfig');
const { ActivityType } = require('discord.js');

module.exports = {
  name: 'setstreamurl',
  description: 'Change l\'URL du stream',
  category: 'botcontrol',
  async execute(client, message, args) {
    if (!(await isBotOwner(message.author.id))) return message.reply({ embeds: [errorEmbed('Réservé aux owners.')] });
    const url = args[0];
    if (!url || !/^https:\/\/(www\.)?(twitch\.tv|youtube\.com)\/.+/.test(url)) {
      return message.reply({ embeds: [errorEmbed('URL invalide. Twitch ou YouTube requis.')] });
    }
    await GlobalConfig.findOneAndUpdate({ key: 'streamUrl' }, { value: url }, { upsert: true });
    client.user.setActivity({ name: 'Zebry Dev 1.0', type: ActivityType.Streaming, url });
    message.reply({ embeds: [successEmbed(`URL de stream : ${url}`)] });
  },
};