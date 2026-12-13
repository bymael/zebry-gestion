const { ActivityType } = require('discord.js');
const GlobalConfig = require('../database/models/GlobalConfig');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`🦓 Zebry Gestion connecté : ${client.user.tag}`);
    console.log(`📊 ${client.guilds.cache.size} serveur(s)`);

    let streamUrl = 'https://twitch.tv/zebrydev';
    try {
      const cfg = await GlobalConfig.findOne({ key: 'streamUrl' });
      if (cfg?.value) streamUrl = cfg.value;
    } catch {}

    const setStreaming = () => {
      client.user.setActivity({
        name: 'Zebry Dev 1.0',
        type: ActivityType.Streaming,
        url: streamUrl,
      });
    };

    setStreaming();
    setInterval(setStreaming, 5 * 60 * 1000);
  },
};