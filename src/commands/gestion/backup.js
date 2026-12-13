const { PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embed');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'backup',
  description: 'Sauvegarde la structure du serveur',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args) {
    const name = args[0] || `backup-${Date.now()}`;
    const dir = path.join(__dirname, '../../../backups');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const data = {
      name: message.guild.name,
      roles: message.guild.roles.cache.map(r => ({ name: r.name, color: r.hexColor, position: r.position })),
      channels: message.guild.channels.cache.map(c => ({ name: c.name, type: c.type, position: c.position })),
    };
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
    message.reply({ embeds: [successEmbed(`Backup \`${name}\` créée.`)] });
  },
};