const { baseEmbed } = require('../../utils/embed');

module.exports = {
  name: 'vocinfo',
  description: 'Activité vocale du serveur',
  async execute(client, message) {
    const guild = message.guild;
    const voiceChannels = guild.channels.cache.filter(c => c.type === 2);
    const membersInVoice = guild.members.cache.filter(m => m.voice.channelId);
    let desc = `**Salons vocaux :** ${voiceChannels.size}\n**Membres en vocal :** ${membersInVoice.size}\n\n`;
    for (const ch of voiceChannels.values()) {
      desc += `• **${ch.name}** : ${ch.members.size}/${ch.userLimit || '∞'}\n`;
    }
    message.reply({ embeds: [baseEmbed('info').setTitle('🔊 Activité vocale').setDescription(desc.slice(0, 4000))] });
  },
};