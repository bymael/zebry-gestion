const fs = require('fs');
const path = require('path');

module.exports = async (client) => {
  const commandsPath = path.join(__dirname, '../commands');
  const categories = fs.readdirSync(commandsPath).filter(f => fs.statSync(path.join(commandsPath, f)).isDirectory());

  let count = 0;
  for (const category of categories) {
    const files = fs.readdirSync(path.join(commandsPath, category)).filter(f => f.endsWith('.js'));
    for (const file of files) {
      try {
        delete require.cache[require.resolve(`../commands/${category}/${file}`)];
        const cmd = require(`../commands/${category}/${file}`);
        if (!cmd.name || !cmd.execute) continue;
        cmd.category = category;
        client.commands.set(cmd.name, cmd);
        if (cmd.aliases) cmd.aliases.forEach(a => client.aliases.set(a, cmd.name));
        count++;
      } catch (err) {
        console.error(`❌ Erreur chargement ${category}/${file}:`, err.message);
      }
    }
  }
  console.log(`✅ ${count} commande(s) chargée(s)`);
};