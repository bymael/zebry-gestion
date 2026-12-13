const { baseEmbed } = require('../../utils/embed');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'changelogs',
  description: 'Notes de mise à jour',
  async execute(client, message) {
    const changelogPath = path.join(__dirname, '../../../CHANGELOG.md');
    if (!fs.existsSync(changelogPath)) {
      return message.reply({ embeds: [baseEmbed('error').setDescription('Aucun changelog.')] });
    }
    const content = fs.readFileSync(changelogPath, 'utf-8').slice(0, 4000);
    message.reply({ embeds: [baseEmbed('info').setTitle('📝 Changelogs').setDescription(content)] });
  },
};