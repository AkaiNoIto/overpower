const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getClan } = require('../../utils/coc');
const GuildConfig = require('../../utils/models/GuildConfig');
const { embedColor, embedColorGreen, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lier-clan')
    .setDescription('🏯 Lie le clan officiel du serveur OVERPOWER')
    .addStringOption((o) =>
      o.setName('tag').setDescription('Tag du clan (ex: #ABC123)').setRequired(true)
    )
    .addStringOption((o) =>
      o.setName('nom').setDescription('Nom court du clan (ex: OVERPOWER 1)').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const tag = interaction.options.getString('tag');
    const nom = interaction.options.getString('nom');

    try {
      const clan = await getClan(tag);

      // Récupère ou crée la config du serveur
      let config = await GuildConfig.findOne({ guildId: interaction.guildId });
      if (!config) config = new GuildConfig({ guildId: interaction.guildId });

      // Ajoute à la liste multi-clans si pas déjà présent
      if (!config.clanTags.includes(clan.tag)) {
        config.clanTags.push(clan.tag);
      }
      // Met à jour le clan principal
      config.clanTag = clan.tag;
      config.linkedAt = new Date();
      config.linkedBy = interaction.user.id;
      await config.save();

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(embedColorGreen)
            .setTitle('✅ Clan lié avec succès !')
            .setThumbnail(clan.badgeUrls?.medium || null)
            .addFields(
              { name: '🏯 Clan', value: `**${clan.name}** \`${clan.tag}\``, inline: true },
              { name: '👥 Membres', value: `${clan.members}/50`, inline: true },
              { name: '🏅 Niveau', value: `Niv. ${clan.clanLevel}`, inline: true },
              { name: '📋 Clans liés', value: config.clanTags.map((t, i) => `\`${i + 1}.\` ${t}`).join('\n'), inline: false },
            )
            .setDescription(
              `Le clan **${clan.name}** est maintenant lié à ce serveur.\n` +
              `Les commandes \`/war\`, \`/clan\`, \`/capital\`, \`/roster\` fonctionneront **sans tag** !`
            )
            .setFooter({ text: footerText }),
        ],
      });

    } catch (err) {
      console.error(err);
      await interaction.editReply({ embeds: [errorEmbed(`Clan introuvable : \`${tag}\``)] });
    }
  },
};
