const GlobalConfig = require('../database/models/GlobalConfig');
const { errorEmbed } = require('./embed');

async function isBotOwner(userId) {
  const envOwners = (process.env.OWNER_IDS || '').split(',').filter(Boolean);
  if (envOwners.includes(userId)) return true;
  const doc = await GlobalConfig.findOne({ key: 'owners' });
  return doc?.value?.includes(userId) || false;
}

async function isBlacklisted(userId) {
  const doc = await GlobalConfig.findOne({ key: 'blacklist' });
  return doc?.value?.includes(userId) || false;
}

async function checkPermissions(client, message, command, guildData) {
  if (await isBlacklisted(message.author.id)) return false;

  if (command.category === 'botcontrol') {
    if (!(await isBotOwner(message.author.id))) {
      await message.reply({ embeds: [errorEmbed('Commande réservée aux owners du bot.')] });
      return false;
    }
    return true;
  }

  const custom = guildData?.permissions?.get?.(command.name);
  if (custom === 'owner' && !(await isBotOwner(message.author.id))) {
    await message.reply({ embeds: [errorEmbed('Permission owner requise.')] });
    return false;
  }

  if (command.permissions?.length) {
    if (!message.member.permissions.has(command.permissions)) {
      await message.reply({ embeds: [errorEmbed('Tu n\'as pas la permission requise.')] });
      return false;
    }
  }

  if (command.botPermissions?.length) {
    if (!message.guild.members.me.permissions.has(command.botPermissions)) {
      await message.reply({ embeds: [errorEmbed('Je n\'ai pas la permission requise.')] });
      return false;
    }
  }

  return true;
}

module.exports = { isBotOwner, isBlacklisted, checkPermissions };