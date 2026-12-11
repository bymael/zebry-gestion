module.exports = {
  name: 'guildDelete',
  async execute(client, guild) {
    console.log(`❌ Retiré : ${guild.name} (${guild.id})`);
  },
};