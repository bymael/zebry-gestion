const { PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  name: 'renew',
  aliases: ['nuke', 'recreate'],
  description: 'Supprime et recrée un salon textuel à l\'identique.',
  usage: '[salon]',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  async execute(client, message, args) {
    // Récupère le salon mentionné ou le salon actuel
    const channel = message.mentions.channels.first() || message.channel;

    // Vérification de sécurité
    if (channel.type !== 0) { // 0 = GuildText
      return message.reply({ embeds: [errorEmbed('Je ne peux recréer que des salons textuels.')] });
    }

    try {
      // Clone le salon avec les mêmes paramètres
      const newChannel = await channel.clone();
      
      // Place le nouveau salon à la même position que l'ancien
      await newChannel.setPosition(channel.position);
      
      // Supprime l'ancien salon
      await channel.delete('Commande renew exécutée');

      // Envoie un message de confirmation dans le nouveau salon
      newChannel.send({ 
        embeds: [successEmbed('Salon recréé avec succès. 🧹')] 
      });
      
    } catch (error) {
      console.error('[RENEW]', error);
      message.reply({ embeds: [errorEmbed('Une erreur est survenue lors de la recréation.')] }).catch(() => {});
    }
  },
};
