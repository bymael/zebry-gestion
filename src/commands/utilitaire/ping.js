const { baseEmbed } = require('../../utils/embed');
module.exports = {
  name: 'ping',
  description: 'Affiche la latence',
  async execute(client, message) {
    const sent = await message.reply('Ping...');
    const ping = sent.createdTimestamp - message.createdTimestamp;
    sent.edit({ embeds: [baseEmbed('success').setDescription(`🏓 **Pong !**\nLatence : \`${ping}ms\`\nAPI : \`${Math.round(client.ws.ping)}ms\``)] });
  },
};