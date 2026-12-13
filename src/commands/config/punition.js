const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'punition',
  aliases: ['punish'],
  description: 'Configure les punitions antiraid',
  permissions: [PermissionFlagsBits.Administrator],
  async execute(client, message, args, guildData) {
    const [module, punishment] = args;
    if (!module || !['derank', 'kick', 'ban'].includes(punishment)) {
      return message.reply({ embeds: [errorEmbed('Usage : `+punition <module/all> <derank/kick/ban>`')] });
    }
    guildData.antiraid.punish = punishment;
    await guildData.save();
    message.reply({ embeds: [successEmbed(`Punition : ${punishment}`)] });
  },
};