const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { embedColor, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('📋 Envoie le panel de création de tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('🎫 Support OVERPOWER')
      .setDescription(
        '**Besoin d\'aide ? Ouvre un ticket !**\n\n' +
        '🎧 **Support** — Aide générale\n' +
        '⚔️ **Recrutement** — Rejoindre un clan\n' +
        '⚠️ **Litige** — Signaler un problème\n' +
        '🤝 **Partenariat** — Proposition\n' +
        '❓ **Autre** — Autre demande\n\n' +
        '*Clique sur le bouton ci-dessous pour créer ton ticket.*'
      )
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setFooter({ text: footerText });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_open')
        .setLabel('🎫 Ouvrir un ticket')
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: '✅ Panel envoyé !', ephemeral: true });
  },
};
