const {
  ChannelType, PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
} = require('discord.js');
const ticketStore = require('../../utils/ticketStore');
const { embedColor, embedColorGreen, embedColorRed, footerText } = require('../../utils/embeds');

// Rôles staff "généraux" : ont accès à TOUS les tickets (claim/close/voir)
function getStaffRoleIds() {
  return (process.env.STAFF_ROLE_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

const TICKET_TYPES = {
  contact_staff: { label: '📞 Contact Staff', description: 'Parler directement à un membre du staff' },
  visuel: { label: '🎨 Photo de profil / Bannière', description: 'Demander un visuel personnalisé', extraRoleId: process.env.GRAPHISTE_ROLE_ID },
  rejoindre_staff: { label: '🛡️ Rejoindre le Staff', description: "Postuler pour rejoindre l'équipe staff" },
  partenariat: { label: '🤝 Partenariat', description: 'Proposer un partenariat' },
};

/** Tous les IDs de rôle autorisés sur un type de ticket donné (staff + rôle additionnel éventuel). */
function getAllowedRoleIds(type) {
  const ids = [...getStaffRoleIds()];
  const extra = TICKET_TYPES[type]?.extraRoleId;
  if (extra) ids.push(extra);
  return [...new Set(ids)];
}

/** Le membre a-t-il accès à ce ticket (staff général OU rôle additionnel du type) ? */
function hasTicketAccess(member, type) {
  return getAllowedRoleIds(type).some((id) => member.roles.cache.has(id));
}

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
    const existing = ticketStore.findOpenByUser(interaction.user.id);
    if (existing) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(embedColorRed).setDescription(`❌ Tu as déjà un ticket ouvert : <#${existing.channelId}>`).setFooter({ text: footerText })],
        ephemeral: true,
      });
    }

    const allowedRoleIds = getAllowedRoleIds(type);

    const ticketId = `ticket-${Date.now().toString(36)}`;
    const channel = await guild.channels.create({
      name: `${type}-${interaction.user.username}`,
      type: ChannelType.GuildText,
      parent: process.env.TICKET_CATEGORY_ID,
      permissionOverwrites: [
        { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ...allowedRoleIds.map((roleId) => ({
          id: roleId,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages],
        })),
      ],
    });

    ticketStore.create({ ticketId, channelId: channel.id, userId: interaction.user.id, type });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_claim').setLabel('📋 Prendre en charge').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Fermer').setStyle(ButtonStyle.Danger),
    );

    const pingRoles = allowedRoleIds.map((id) => `<@&${id}>`).join(' ');

    await channel.send({
      content: `<@${interaction.user.id}> ${pingRoles}`,
      embeds: [
        new EmbedBuilder()
          .setColor(embedColor)
          .setTitle(`${typeLabel} — Ticket ouvert`)
          .setDescription(`Bonjour <@${interaction.user.id}> !\nDécris ta demande et un membre du staff te répondra dès que possible.`)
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
    const ticket = ticketStore.findByChannel(interaction.channelId, 'open');
    if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });

    if (!hasTicketAccess(interaction.member, ticket.type)) {
      return interaction.reply({ content: '❌ Tu n\'es pas autorisé à prendre en charge ce ticket.', ephemeral: true });
    }

    ticketStore.update(ticket.ticketId, { claimedBy: interaction.user.id });

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColorGreen).setDescription(`✅ Ticket pris en charge par <@${interaction.user.id}>`).setFooter({ text: footerText })],
    });
  }

  // ── Fermeture ──────────────────────────────────────────
  if (interaction.customId === 'ticket_close') {
    const ticket = ticketStore.findByChannel(interaction.channelId);

    const isOwner = interaction.user.id === ticket?.userId;
    const isAuthorized = ticket ? hasTicketAccess(interaction.member, ticket.type) : false;

    if (!isOwner && !isAuthorized) {
      return interaction.reply({ content: '❌ Tu ne peux pas fermer ce ticket.', ephemeral: true });
    }

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColorRed).setDescription('🔒 Fermeture dans 5 secondes...').setFooter({ text: footerText })],
    });

    if (ticket) {
      ticketStore.update(ticket.ticketId, { status: 'closed', closedAt: new Date().toISOString() });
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
