const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
  name: 'help',
  aliases: ['aide', 'h'],
  description: 'Liste les commandes',
  async execute(client, message, args, guildData) {
    const categories = {};
    client.commands.forEach(c => {
      if (c.category === 'botcontrol') return;
      if (!categories[c.category]) categories[c.category] = [];
      categories[c.category].push(c);
    });

    const emojiMap = { utilitaire: '🔧', moderation: '🔨', config: '⚙️', gestion: '📊', ticket: '🎫' };

    const embed = new EmbedBuilder().setColor(config.colors.primary)
      .setTitle(`🦓 ${config.botName} — Aide`)
      .setDescription(`Préfixe : \`${guildData.prefix}\`\nTotal : **${client.commands.size}** commandes\n\nSélectionne une catégorie.`)
      .setFooter({ text: config.footer })
      .setTimestamp();

    const options = Object.keys(categories).slice(0, 25).map(cat =>
      new StringSelectMenuOptionBuilder()
        .setLabel(cat.charAt(0).toUpperCase() + cat.slice(1))
        .setValue(cat)
        .setEmoji(emojiMap[cat] || '📁')
        .setDescription(`${categories[cat].length} commande(s)`)
    );

    const select = new StringSelectMenuBuilder().setCustomId('help_select').setPlaceholder('Choisir catégorie').addOptions(options);
    const sent = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });

    client.helpCache.set(sent.id, { categories, emojiMap, prefix: guildData.prefix, authorId: message.author.id });
  },
};