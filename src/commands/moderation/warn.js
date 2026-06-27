const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Infraction = require('../../utils/models/Infraction');
const { embedColor, embedColorRed, successEmbed, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('⚠️ Avertir un membre')
    .addUserOption((o) => o.setName('membre').setDescription('Membre à avertir').setRequired(true))
    .addStringOption((o) => o.setName('raison').setDescription('Raison').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('membre');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';

    if (!target) return interaction.reply({ embeds: [errorEmbed('Membre introuvable.')], ephemeral: true });
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Tu ne peux pas te warn toi-même.')], ephemeral: true });

    await Infraction.create({ guildId: interaction.guildId, userId: target.id, moderatorId: interaction.user.id, type: 'warn', reason: raison });

    const count = await Infraction.countDocuments({ guildId: interaction.guildId, userId: target.id, type: 'warn', active: true });

    // Notify target
    try {
      await target.send({
        embeds: [new EmbedBuilder().setColor(embedColorRed).setTitle('⚠️ Avertissement')
          .setDescription(`Tu as reçu un avertissement sur **${interaction.guild.name}**\n**Raison :** ${raison}`)
          .setFooter({ text: footerText })],
      });
    } catch {}

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(embedColor)
        .setTitle('⚠️ Avertissement émis')
        .addFields(
          { name: 'Membre', value: `${target} (${target.user.tag})`, inline: true },
          { name: 'Modérateur', value: `${interaction.user}`, inline: true },
          { name: 'Raison', value: raison, inline: false },
          { name: '📊 Total warns', value: `${count} avertissement(s)`, inline: true },
        )
        .setFooter({ text: footerText }).setTimestamp()],
    });

    // Log
    const logCh = interaction.guild.channels.cache.get(process.env.MOD_LOG_CHANNEL_ID);
    logCh?.send({
      embeds: [new EmbedBuilder().setColor(embedColor).setTitle('⚠️ Warn')
        .addFields(
          { name: 'Membre', value: `${target.user.tag} (${target.id})`, inline: true },
          { name: 'Modérateur', value: `${interaction.user.tag}`, inline: true },
          { name: 'Raison', value: raison },
        ).setTimestamp().setFooter({ text: footerText })],
    });
  },
};
