module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`🦓 Zebry Gestion connecté en tant que ${client.user.tag}`);
    console.log(`📊 ${client.guilds.cache.size} serveur(s)`);

    const activities = [
      { name: `${client.guilds.cache.size} serveurs 🦓`, type: 3 },
      { name: '+help | Zebry Gestion', type: 0 },
      { name: 'la gestion de votre serveur', type: 3 },
    ];

    let i = 0;
    const setStatus = () => {
      const a = activities[i % activities.length];
      client.user.setActivity(a.name, { type: a.type });
      i++;
    };
    setStatus();
    setInterval(setStatus, 30000);
  },
};