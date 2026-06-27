// ─── MUTE (Timeout Discord) ────────────────────────────────
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const Infraction = require('../../utils/models/Infraction');
const { embedColor, embedColorRed, successEmbed, errorEmbed, footerText } = require('../../utils/embeds');
const ms = require('ms');

// ──────────────────────────────────────────────────────────
//  /mute
// ──────────────────────────────────────────────────────────
const mute = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('🔇 Mute un membre (timeout)')
    .addUserOption((o) => o.setName('membre').setDescription('Membre').setRequired(true))
    .addStringOption((o) => o.setName('duree').setDescription('Durée (ex: 10m, 1h, 7d)').setRequired(true))
    .addStringOption((o) => o.setName('raison').setDescription('Raison').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('membre');
    const durStr = interaction.options.getString('duree');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';
    const duration = ms(durStr);

    if (!target) return interaction.reply({ embeds: [errorEmbed('Membre introuvable.')], ephemeral: true });
    if (!duration || duration > 28 * 24 * 60 * 60 * 1000) return interaction.reply({ embeds: [errorEmbed('Durée invalide (max 28 jours).')], ephemeral: true });

    await target.timeout(duration, raison);
    await Infraction.create({ guildId: interaction.guildId, userId: target.id, moderatorId: interaction.user.id, type: 'mute', reason: raison, duration: durStr, expiresAt: new Date(Date.now() + duration) });

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('🔇 Membre mute')
        .addFields(
          { name: 'Membre', value: `${target}`, inline: true },
          { name: 'Durée', value: durStr, inline: true },
          { name: 'Raison', value: raison },
        ).setFooter({ text: footerText }).setTimestamp()],
    });

    const logCh = interaction.guild.channels.cache.get(process.env.MOD_LOG_CHANNEL_ID);
    logCh?.send({ embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('🔇 Mute').addFields({ name: 'Membre', value: `${target.user.tag}`, inline: true }, { name: 'Durée', value: durStr, inline: true }, { name: 'Mod', value: interaction.user.tag, inline: true }, { name: 'Raison', value: raison }).setTimestamp().setFooter({ text: footerText })] });
  },
};

// ──────────────────────────────────────────────────────────
//  /kick
// ──────────────────────────────────────────────────────────
const kick = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('👢 Expulse un membre')
    .addUserOption((o) => o.setName('membre').setDescription('Membre').setRequired(true))
    .addStringOption((o) => o.setName('raison').setDescription('Raison').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('membre');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';

    if (!target) return interaction.reply({ embeds: [errorEmbed('Membre introuvable.')], ephemeral: true });
    if (!target.kickable) return interaction.reply({ embeds: [errorEmbed('Je ne peux pas expulser ce membre.')], ephemeral: true });

    try { await target.send({ embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('👢 Expulsion').setDescription(`Tu as été expulsé de **${interaction.guild.name}**\n**Raison :** ${raison}`).setFooter({ text: footerText })] }); } catch {}

    await target.kick(raison);
    await Infraction.create({ guildId: interaction.guildId, userId: target.id, moderatorId: interaction.user.id, type: 'kick', reason: raison });

    await interaction.reply({ embeds: [successEmbed(`**${target.user.tag}** a été expulsé. Raison : ${raison}`)] });
    const logCh = interaction.guild.channels.cache.get(process.env.MOD_LOG_CHANNEL_ID);
    logCh?.send({ embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('👢 Kick').addFields({ name: 'Membre', value: target.user.tag, inline: true }, { name: 'Mod', value: interaction.user.tag, inline: true }, { name: 'Raison', value: raison }).setTimestamp().setFooter({ text: footerText })] });
  },
};

// ──────────────────────────────────────────────────────────
//  /ban
// ──────────────────────────────────────────────────────────
const ban = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('🔨 Bannit un membre')
    .addUserOption((o) => o.setName('membre').setDescription('Membre').setRequired(true))
    .addStringOption((o) => o.setName('raison').setDescription('Raison').setRequired(false))
    .addIntegerOption((o) => o.setName('supprimer').setDescription('Supprimer les messages des X derniers jours (0-7)').setMinValue(0).setMaxValue(7).setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('membre') || interaction.options.getUser('membre');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';
    const deleteMessageDays = interaction.options.getInteger('supprimer') || 0;

    if (!target) return interaction.reply({ embeds: [errorEmbed('Membre introuvable.')], ephemeral: true });

    try { await target.send?.({ embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('🔨 Bannissement').setDescription(`Tu as été banni de **${interaction.guild.name}**\n**Raison :** ${raison}`).setFooter({ text: footerText })] }); } catch {}

    await interaction.guild.members.ban(target, { reason: raison, deleteMessageDays });
    await Infraction.create({ guildId: interaction.guildId, userId: target.id || target.user?.id, moderatorId: interaction.user.id, type: 'ban', reason: raison });

    await interaction.reply({ embeds: [successEmbed(`**${target.user?.tag || target.tag}** a été banni. Raison : ${raison}`)] });
    const logCh = interaction.guild.channels.cache.get(process.env.MOD_LOG_CHANNEL_ID);
    logCh?.send({ embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('🔨 Ban').addFields({ name: 'Membre', value: target.user?.tag || target.tag, inline: true }, { name: 'Mod', value: interaction.user.tag, inline: true }, { name: 'Raison', value: raison }).setTimestamp().setFooter({ text: footerText })] });
  },
};

// ──────────────────────────────────────────────────────────
//  /unban
// ──────────────────────────────────────────────────────────
const unban = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('✅ Débannit un utilisateur')
    .addStringOption((o) => o.setName('userid').setDescription('ID Discord de l\'utilisateur').setRequired(true))
    .addStringOption((o) => o.setName('raison').setDescription('Raison').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    const userId = interaction.options.getString('userid');
    const raison = interaction.options.getString('raison') || 'Débannissement';

    try {
      const user = await interaction.client.users.fetch(userId);
      await interaction.guild.members.unban(userId, raison);
      await interaction.reply({ embeds: [successEmbed(`**${user.tag}** a été débanni.`)] });
    } catch {
      await interaction.reply({ embeds: [errorEmbed('Utilisateur introuvable ou non banni.')], ephemeral: true });
    }
  },
};

// ──────────────────────────────────────────────────────────
//  /infractions
// ──────────────────────────────────────────────────────────
const infractions = {
  data: new SlashCommandBuilder()
    .setName('infractions')
    .setDescription('📋 Affiche les infractions d\'un membre')
    .addUserOption((o) => o.setName('membre').setDescription('Membre').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getUser('membre');
    const list = await Infraction.find({ guildId: interaction.guildId, userId: target.id }).sort({ createdAt: -1 }).limit(10);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`📋 Infractions — ${target.tag}`)
      .setThumbnail(target.displayAvatarURL())
      .setFooter({ text: footerText })
      .setTimestamp();

    if (!list.length) {
      embed.setDescription('✅ Aucune infraction enregistrée.');
    } else {
      const ICONS = { warn: '⚠️', mute: '🔇', kick: '👢', ban: '🔨' };
      embed.setDescription(
        list.map((i, idx) =>
          `\`${idx + 1}.\` ${ICONS[i.type]} **${i.type.toUpperCase()}** — <@${i.moderatorId}>\n> ${i.reason} | <t:${Math.floor(i.createdAt / 1000)}:R>`
        ).join('\n\n')
      );
    }

    await interaction.reply({ embeds: [embed] });
  },
};

// ──────────────────────────────────────────────────────────
//  /clear
// ──────────────────────────────────────────────────────────
const clear = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('🧹 Supprime des messages en masse')
    .addIntegerOption((o) => o.setName('nombre').setDescription('Nombre de messages (1–100)').setRequired(true).setMinValue(1).setMaxValue(100))
    .addUserOption((o) => o.setName('membre').setDescription('Filtrer par membre').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const nb = interaction.options.getInteger('nombre');
    const filterUser = interaction.options.getUser('membre');

    await interaction.deferReply({ ephemeral: true });
    let messages = await interaction.channel.messages.fetch({ limit: 100 });
    if (filterUser) messages = messages.filter((m) => m.author.id === filterUser.id);
    const toDelete = [...messages.values()].slice(0, nb);

    const deleted = await interaction.channel.bulkDelete(toDelete, true);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(`✅ **${deleted.size}** message(s) supprimé(s).`).setFooter({ text: footerText })] });
  },
};

module.exports = { mute, kick, ban, unban, infractions, clear };
