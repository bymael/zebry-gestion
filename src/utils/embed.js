const { EmbedBuilder } = require('discord.js');
const config = require('../../config.json');

function baseEmbed(color = 'primary') {
  return new EmbedBuilder()
    .setColor(config.colors[color] || config.colors.primary)
    .setFooter({ text: config.footer });
}

function errorEmbed(text) {
  return baseEmbed('error').setDescription(`❌ ${text}`);
}

function successEmbed(text) {
  return baseEmbed('success').setDescription(`✅ ${text}`);
}

function warnEmbed(text) {
  return baseEmbed('warning').setDescription(`⚠️ ${text}`);
}

module.exports = { baseEmbed, errorEmbed, successEmbed, warnEmbed };