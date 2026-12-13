const Guild = require('../database/models/Guild');
const Ticket = require('../database/models/Ticket');
const { checkPermissions } = require('../utils/permissions');
const { errorEmbed, baseEmbed } = require('../utils/embed');
const { track, punish } = require('../utils/antiraid');
const { createTicketChannel } = require('../utils/ticketUtils');
const { EmbedBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    if (message.author.bot) return;

    // ===== MODMAIL (MP) =====
    if (!message.guild) {
      const allGuilds = await Guild.find({ 'tickets.modmailEnabled': true });
      if (!allGuilds.length) return;
      const guildData = allGuilds[0];
      const guild = client.guilds.cache.get(guildData.guildId);
      if (!guild) return;

      let ticket = await Ticket.findOne({ guildId: guild.id, userId: message.author.id, type: 'modmail', status: 'open' });

      if (!ticket) {
        const result = await createTicketChannel(guild, message.author, guildData, 'modmail', 'MP');
        if (result.error) return message.author.send(`❌ ${result.error}`).catch(() => {});
        ticket = result.ticket;
        await result.channel.send({
          embeds: [new EmbedBuilder().setColor(config.colors.info)
            .setTitle(`📬 Modmail de ${message.author.tag}`)
            .setDescription(`Utilisateur : ${message.author}\n\nRéponds ici pour répondre en MP.`)
            .setTimestamp()],
        });
      }

      const channel = guild.channels.cache.get(ticket.channelId);
      if (!channel) return;
      const attachments = [...message.attachments.values()].map(a => a.url);

      // Markdown : {MemberName} - Le message
      const markdown = `**${message.author.username}** - ${message.content || '*[pièce jointe]*'}`;

      await channel.send({
        content: markdown,
        embeds: [new EmbedBuilder().setColor(config.colors.info)
          .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
          .setDescription(message.content || '*[pièce jointe]*')
          .setImage(attachments[0] || null)
          .setTimestamp()],
      }).catch(() => {});
      message.author.send('✅ Message transmis au staff.').catch(() => {});
      return;
    }

    // ===== SERVEUR =====
    let guildData = await Guild.findOne({ guildId: message.guild.id });
    if (!guildData) guildData = await Guild.create({ guildId: message.guild.id });

    const prefix = guildData.prefix || '+';

    // Ping du bot
    if (message.mentions.has(client.user) && !message.content.startsWith(prefix)) {
      return message.reply({
        embeds: [baseEmbed('info').setTitle('🦓 Zebry Gestion')
          .setDescription(`Préfixe actuel : \`${prefix}\`\nUtilise \`${prefix}help\` pour voir mes commandes.`)],
      });
    }

    // Modmail reply (staff → user)
    const modmailTicket = await Ticket.findOne({ channelId: message.channel.id, type: 'modmail', status: 'open' });
    if (modmailTicket) {
      const user = await client.users.fetch(modmailTicket.userId).catch(() => null);
      if (user) {
        const attachments = [...message.attachments.values()].map(a => a.url);
        const markdown = `**Staff (${message.guild.name})** - ${message.content || '*[pièce jointe]*'}`;
        await user.send({
          content: markdown,
          embeds: [new EmbedBuilder().setColor(config.colors.primary)
            .setAuthor({ name: `Staff — ${message.guild.name}`, iconURL: message.guild.iconURL() })
            .setDescription(message.content || '*[pièce jointe]*')
            .setImage(attachments[0] || null)
            .setTimestamp()],
        }).catch(() => {
          message.channel.send('⚠️ Impossible d\'envoyer le MP.').catch(() => {});
        });
      }
    }

    // Anti-poll
    if (message.poll && !message.member.permissions.has('ManageMessages') && guildData.moderation.antiPoll.enabled) {
      await message.delete().catch(() => {});
      await message.channel.send({ embeds: [errorEmbed('❌ Les sondages ne sont pas autorisés ici.')] });
      return;
    }

    // Antieveryone
    if (message.mentions.everyone && !message.member.permissions.has('MentionEveryone') && guildData.antiraid.antieveryone.enabled) {
      await message.delete().catch(() => {});
      const count = track(message.guild.id, 'everyone', guildData.antiraid.antieveryone.duration);
      if (count >= guildData.antiraid.antieveryone.count) {
        await punish(message.guild, guildData, message.author);
      }
      return;
    }

    // Antispam
    if (guildData.moderation.antispam.enabled && !message.member.permissions.has('ManageMessages')) {
      const key = `${message.guild.id}-${message.author.id}`;
      const now = Date.now();
      const entry = client.spamCache.get(key) || { count: 0, start: now };
      if (now - entry.start > guildData.moderation.antispam.duration) {
        entry.count = 1; entry.start = now;
      } else {
        entry.count++;
      }
      client.spamCache.set(key, entry);
      if (entry.count >= guildData.moderation.antispam.count) {
        try { await message.member.timeout(60000, 'Anti-spam'); } catch {}
        await message.channel.send({ embeds: [errorEmbed(`${message.author} mute 1min pour spam.`)] });
        client.spamCache.delete(key);
      }
    }

    // Badwords
    if (guildData.moderation.badwords.length && !message.member.permissions.has('ManageMessages')) {
      const found = guildData.moderation.badwords.find(w => message.content.toLowerCase().includes(w.toLowerCase()));
      if (found) {
        await message.delete().catch(() => {});
        await message.channel.send({ embeds: [errorEmbed(`Mot interdit : \`${found}\``)] });
        return;
      }
    }

    // Commande custom (texte)
    const custom = guildData.customCommands.find(c => message.content === prefix + c.name);
    if (custom) {
      const response = custom.response
        .replace(/{user}/g, message.author.username)
        .replace(/{mention}/g, message.author.toString())
        .replace(/{server}/g, message.guild.name)
        .replace(/{membercount}/g, message.guild.memberCount)
        .replace(/{channel}/g, message.channel.toString());
      return message.channel.send(response);
    }

    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    // Résolution des alias custom (+renamecmd)
    let resolvedName = commandName;
    if (guildData.customAliases && guildData.customAliases.has(commandName)) {
      resolvedName = guildData.customAliases.get(commandName);
    }

    const command = client.commands.get(resolvedName) || client.commands.get(client.aliases.get(resolvedName));
    if (!command) return;

    if (!(await checkPermissions(client, message, command, guildData))) return;

    try {
      await command.execute(client, message, args, guildData);
    } catch (err) {
      console.error(`[CMD ${command.name}]`, err);
      message.reply({ embeds: [errorEmbed('Une erreur est survenue.')] }).catch(() => {});
    }
  },
};