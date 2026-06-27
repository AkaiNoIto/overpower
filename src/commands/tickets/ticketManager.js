const {
  ChannelType, PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
} = require('discord.js');
const Ticket = require('../../utils/models/Ticket');
const { embedColor, embedColorGreen, embedColorRed, footerText } = require('../../utils/embeds');

const TICKET_TYPES = {
  support: { label: '🎧 Support', description: 'Aide générale' },
  recrutement: { label: '⚔️ Recrutement', description: 'Rejoindre un clan OVERPOWER' },
  litige: { label: '⚠️ Litige', description: 'Signaler un problème' },
  partenariat: { label: '🤝 Partenariat', description: 'Proposition de partenariat' },
  autre: { label: '❓ Autre', description: 'Autre demande' },
};

async function handleTicketButton(interaction, client) {
  // ── Ouvre le menu de type ──────────────────────────────
  if (interaction.customId === 'ticket_open') {
    const select = new StringSelectMenuBuilder()
      .setCustomId('ticket_type_select')
      .setPlaceholder('Choisis le type de ticket...')
      .addOptions(
        Object.entries(TICKET_TYPES).map(([value, { label, description }]) =>
          new StringSelectMenuOptionBuilder().setLabel(label).setValue(value).setDescription(description)
        )
      );
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColor).setTitle('🎫 Quel est le sujet de ton ticket ?').setFooter({ text: footerText })],
      components: [new ActionRowBuilder().addComponents(select)],
      ephemeral: true,
    });
  }

  // ── Crée le ticket ─────────────────────────────────────
  if (interaction.customId === 'ticket_type_select') {
    const type = interaction.values[0];
    const typeLabel = TICKET_TYPES[type].label;
    const guild = interaction.guild;

    // Limite : 1 ticket ouvert par user
    const existing = await Ticket.findOne({ userId: interaction.user.id, status: 'open' });
    if (existing) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(embedColorRed).setDescription(`❌ Tu as déjà un ticket ouvert : <#${existing.channelId}>`).setFooter({ text: footerText })],
        ephemeral: true,
      });
    }

    const ticketId = `ticket-${Date.now().toString(36)}`;
    const channel = await guild.channels.create({
      name: `${type}-${interaction.user.username}`,
      type: ChannelType.GuildText,
      parent: process.env.TICKET_CATEGORY_ID,
      permissionOverwrites: [
        { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        { id: process.env.MOD_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages] },
      ],
    });

    await Ticket.create({ ticketId, channelId: channel.id, userId: interaction.user.id, type });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_claim').setLabel('📋 Prendre en charge').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Fermer').setStyle(ButtonStyle.Danger),
    );

    await channel.send({
      content: `<@${interaction.user.id}> <@&${process.env.MOD_ROLE_ID}>`,
      embeds: [
        new EmbedBuilder()
          .setColor(embedColor)
          .setTitle(`${typeLabel} — Ticket ouvert`)
          .setDescription(`Bonjour <@${interaction.user.id}> !\nDescris ton problème et un modérateur te répondra dès que possible.`)
          .addFields({ name: 'Type', value: typeLabel, inline: true }, { name: 'Ticket ID', value: `\`${ticketId}\``, inline: true })
          .setFooter({ text: footerText }),
      ],
      components: [row],
    });

    // Log
    const logChannel = guild.channels.cache.get(process.env.TICKET_LOG_CHANNEL_ID);
    logChannel?.send({
      embeds: [
        new EmbedBuilder().setColor(embedColor)
          .setTitle('📂 Ticket créé')
          .addFields(
            { name: 'Utilisateur', value: `<@${interaction.user.id}>`, inline: true },
            { name: 'Type', value: typeLabel, inline: true },
            { name: 'Salon', value: `<#${channel.id}>`, inline: true },
          )
          .setFooter({ text: footerText })
          .setTimestamp(),
      ],
    });

    return interaction.reply({ embeds: [new EmbedBuilder().setColor(embedColorGreen).setDescription(`✅ Ticket créé : <#${channel.id}>`).setFooter({ text: footerText })], ephemeral: true });
  }

  // ── Claim ──────────────────────────────────────────────
  if (interaction.customId === 'ticket_claim') {
    if (!interaction.member.roles.cache.has(process.env.MOD_ROLE_ID)) {
      return interaction.reply({ content: '❌ Réservé aux modérateurs.', ephemeral: true });
    }
    const ticket = await Ticket.findOne({ channelId: interaction.channelId, status: 'open' });
    if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });

    ticket.claimedBy = interaction.user.id;
    await ticket.save();

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColorGreen).setDescription(`✅ Ticket pris en charge par <@${interaction.user.id}>`).setFooter({ text: footerText })],
    });
  }

  // ── Fermeture ──────────────────────────────────────────
  if (interaction.customId === 'ticket_close') {
    if (!interaction.member.roles.cache.has(process.env.MOD_ROLE_ID) && interaction.user.id !== (await Ticket.findOne({ channelId: interaction.channelId }))?.userId) {
      return interaction.reply({ content: '❌ Tu ne peux pas fermer ce ticket.', ephemeral: true });
    }

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColorRed).setDescription('🔒 Fermeture dans 5 secondes...').setFooter({ text: footerText })],
    });

    const ticket = await Ticket.findOne({ channelId: interaction.channelId });
    if (ticket) {
      ticket.status = 'closed';
      ticket.closedAt = new Date();
      await ticket.save();
    }

    // Log fermeture
    const logChannel = interaction.guild.channels.cache.get(process.env.TICKET_LOG_CHANNEL_ID);
    logChannel?.send({
      embeds: [
        new EmbedBuilder().setColor(embedColorRed)
          .setTitle('🔒 Ticket fermé')
          .addFields(
            { name: 'Fermé par', value: `<@${interaction.user.id}>`, inline: true },
            { name: 'Salon', value: interaction.channel.name, inline: true },
          )
          .setFooter({ text: footerText })
          .setTimestamp(),
      ],
    });

    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
  }
}

module.exports = { handleTicketButton };
