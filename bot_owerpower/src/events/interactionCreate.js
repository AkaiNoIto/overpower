const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { errorEmbed } = require('../utils/embeds');
const { handleTicketButton } = require('../commands/tickets/ticketManager');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {

    // ── Slash Commands ──────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      // Cooldown
      const { cooldowns } = client;
      if (!cooldowns.has(command.data.name)) cooldowns.set(command.data.name, new Map());
      const now = Date.now();
      const timestamps = cooldowns.get(command.data.name);
      const cooldownAmount = (command.cooldown ?? 3) * 1000;
      if (timestamps.has(interaction.user.id)) {
        const expiry = timestamps.get(interaction.user.id) + cooldownAmount;
        if (now < expiry) {
          const remaining = ((expiry - now) / 1000).toFixed(1);
          return interaction.reply({
            embeds: [errorEmbed(`Cooldown actif, attends encore **${remaining}s**.`)],
            ephemeral: true,
          });
        }
      }
      timestamps.set(interaction.user.id, now);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

      try {
        await command.execute(interaction, client);
      } catch (err) {
        console.error(`Erreur /${interaction.commandName}:`, err);
        const msg = { embeds: [errorEmbed('Une erreur est survenue.')], ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(msg);
        } else {
          await interaction.reply(msg);
        }
      }
    }

    // ── Boutons (tickets) ───────────────────────────────────
    if (interaction.isButton()) {
      if (interaction.customId.startsWith('ticket_')) {
        await handleTicketButton(interaction, client);
      }
    }

    // ── Select menus (tickets type) ─────────────────────────
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'ticket_type_select') {
        await handleTicketButton(interaction, client);
      }
    }
  },
};
