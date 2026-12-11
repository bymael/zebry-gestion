const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');
const { translations } = require('../../utils/i18n');

module.exports = {
  name: 'lang',
  aliases: ['language', 'setlang'],
  description: 'Change la langue',
  permissions: [PermissionFlagsBits.ManageGuild],
  async execute(client, message, args, guildData) {
    const lang = args[0];
    if (!lang || !translations[lang]) return message.reply({ embeds: [errorEmbed(`Dispos : ${Object.keys(translations).join(', ')}`)] });
    guildData.lang = lang;
    await guildData.save();
    message.reply({ embeds: [successEmbed(`Langue : ${lang}`)] });
  },
};