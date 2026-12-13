    // ===== HELP PAGINATION =====
    if (interaction.isButton() && interaction.customId.startsWith('help_')) {
      const cache = client.helpCache.get(interaction.message.id);
      if (!cache) return interaction.reply({ content: '❌ Menu expiré.', ephemeral: true });
      
      // Vérifier que c'est bien l'auteur du message qui clique
      if (interaction.user.id !== cache.authorId) {
        return interaction.reply({ content: '❌ Ce menu ne t\'appartient pas.', ephemeral: true });
      }

      const action = interaction.customId;

      if (action === 'help_close') {
        client.helpCache.delete(interaction.message.id);
        return interaction.message.delete().catch(() => {});
      }

      if (action === 'help_prev' && cache.currentPage > 0) {
        cache.currentPage--;
      } else if (action === 'help_next' && cache.currentPage < cache.pages.length - 1) {
        cache.currentPage++;
      }

      // Mettre à jour les boutons (pour désactiver ◀️ ou ▶️ si on est au bout)
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('help_prev')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(cache.currentPage === 0),
        new ButtonBuilder()
          .setCustomId('help_close')
          .setEmoji('🗑️')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('help_next')
          .setEmoji('▶️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(cache.currentPage === cache.pages.length - 1)
      );

      // Mettre à jour le message
      await interaction.update({ 
        embeds: [cache.pages[cache.currentPage]], 
        components: [row] 
      });
    }
