const {
  PermissionFlagsBits, EmbedBuilder, ActionRowBuilder,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
  ButtonBuilder, ButtonStyle,
} = require('discord.js');
const RoleMenu = require('../../database/models/RoleMenu');
const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embed');
const config = require('../../../config.json');

module.exports = {
  name: 'rolemenu',
  aliases: ['reactionrole', 'rr'],
  description: 'Crée un menu de rôles',
  permissions: [PermissionFlagsBits.ManageRoles],
  async execute(client, message, args, guildData) {
    const sub = args[0];

    if (sub === 'create') {
      const title = args.slice(1).join(' ') || 'Choisis tes rôles';
      const menu = await RoleMenu.create({
        guildId: message.guild.id,
        channelId: message.channel.id,
        messageId: 'pending-' + Date.now(),
        title,
      });
      return message.reply({ embeds: [successEmbed(`Menu \`${menu._id}\` créé. \`+rolemenu add ${menu._id} @role\``)] });
    }

    if (sub === 'add') {
      const menu = await RoleMenu.findById(args[1]).catch(() => null);
      if (!menu) return message.reply({ embeds: [errorEmbed('Menu introuvable.')] });
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [errorEmbed('Mentionne un rôle.')] });
      menu.options.push({ roleId: role.id, label: role.name, emoji: args[3] || '🎭' });
      await menu.save();
      return message.reply({ embeds: [successEmbed(`${role} ajouté.`)] });
    }

    if (sub === 'mode') {
      const menu = await RoleMenu.findById(args[1]).catch(() => null);
      if (!menu) return message.reply({ embeds: [errorEmbed('Menu introuvable.')] });
      if (!['select', 'buttons', 'reactions'].includes(args[2])) return;
      menu.mode = args[2];
      await menu.save();
      return message.reply({ embeds: [successEmbed(`Mode : ${args[2]}`)] });
    }

    if (sub === 'max') {
      const menu = await RoleMenu.findById(args[1]).catch(() => null);
      if (!menu) return;
      menu.maxRoles = parseInt(args[2]) || 1;
      await menu.save();
      return message.reply({ embeds: [successEmbed(`Max : ${menu.maxRoles}`)] });
    }

    if (sub === 'send') {
      const menu = await RoleMenu.findById(args[1]).catch(() => null);
      if (!menu) return message.reply({ embeds: [errorEmbed('Menu introuvable.')] });
      if (!menu.options.length) return message.reply({ embeds: [errorEmbed('Aucun rôle.')] });

      const embed = new EmbedBuilder().setColor(config.colors.primary)
        .setTitle(menu.title)
        .setDescription(menu.description + '\n\n' + menu.options.map(o => `${o.emoji} <@&${o.roleId}>`).join('\n'));

      const components = [];
      if (menu.mode === 'select') {
        const select = new StringSelectMenuBuilder()
          .setCustomId(`rolemenu_select_${menu._id}`)
          .setPlaceholder('Sélectionne')
          .setMinValues(0)
          .setMaxValues(menu.maxRoles || 1)
          .addOptions(menu.options.slice(0, 25).map(o =>
            new StringSelectMenuOptionBuilder().setLabel(o.label).setValue(o.roleId).setEmoji(o.emoji || '🎭')
          ));
        components.push(new ActionRowBuilder().addComponents(select));
      } else if (menu.mode === 'buttons') {
        for (let i = 0; i < menu.options.length; i += 5) {
          const row = new ActionRowBuilder();
          for (const o of menu.options.slice(i, i + 5)) {
            row.addComponents(new ButtonBuilder()
              .setCustomId(`rolemenu_btn_${menu._id}_${o.roleId}`)
              .setLabel(o.label).setEmoji(o.emoji || '🎭').setStyle(ButtonStyle.Secondary));
          }
          components.push(row);
        }
      }

      const sent = await message.channel.send({ embeds: [embed], components });
      if (menu.mode === 'reactions') {
        for (const o of menu.options) await sent.react(o.emoji || '🎭').catch(() => {});
      }
      menu.messageId = sent.id;
      menu.channelId = message.channel.id;
      await menu.save();
      return message.reply({ embeds: [successEmbed('Menu envoyé !')] });
    }

    if (sub === 'list') {
      const menus = await RoleMenu.find({ guildId: message.guild.id });
      if (!menus.length) return message.reply({ embeds: [errorEmbed('Aucun menu.')] });
      return message.reply({ embeds: [baseEmbed('info').setTitle('Menus').setDescription(menus.map(m => `• \`${m._id}\` — ${m.title} (${m.options.length} rôles, ${m.mode})`).join('\n'))] });
    }

    if (sub === 'delete' || sub === 'del') {
      const menu = await RoleMenu.findByIdAndDelete(args[1]).catch(() => null);
      if (!menu) return message.reply({ embeds: [errorEmbed('Menu introuvable.')] });
      return message.reply({ embeds: [successEmbed('Supprimé.')] });
    }

    message.reply({ embeds: [errorEmbed('Usage : `+rolemenu <create|add|mode|max|send|list|delete>`')] });
  },
};