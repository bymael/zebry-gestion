const { successEmbed, errorEmbed } = require('../../utils/embed');
const User = require('../../database/models/User');

module.exports = {
  name: 'warn',
  description: 'Warn un membre',
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.reply({ embeds: [errorEmbed('Mentionne un membre.')] });
    const reason = args.slice(1).join(' ') || 'Aucune raison';
    await User.findOneAndUpdate(
      { userId: member.id },
      { $push: { sanctions: { type: 'warn', reason, moderatorId: message.author.id, guildId: message.guild.id } } },
      { upsert: true }
    );
    message.reply({ embeds: [successEmbed(`**${member.user.tag}** warn : ${reason}`)] });
  },
};