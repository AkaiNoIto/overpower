const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlayer } = require('../../utils/coc');
const LinkedPlayer = require('../../utils/models/LinkedPlayer');
const { embedColor, embedColorGreen, embedColorRed, errorEmbed, footerText, leagueEmoji } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('link')
    .setDescription('🔗 Lie ton compte Clash of Clans à ton Discord')
    .addStringOption((o) =>
      o.setName('tag').setDescription('Ton tag joueur CoC (ex: #ABC123)').setRequired(true)
    )
    .addBooleanOption((o) =>
      o.setName('secondaire').setDescription('Ajouter comme compte secondaire ?').setRequired(false)
    ),

  cooldown: 10,

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const tag = interaction.options.getString('tag');
    const isAlt = interaction.options.getBoolean('secondaire') ?? false;

    try {
      const player = await getPlayer(tag);
      const existing = await LinkedPlayer.findOne({ discordId: interaction.user.id, guildId: interaction.guildId });

      if (isAlt) {
        // Ajout compte secondaire
        if (!existing) {
          return interaction.editReply({ embeds: [errorEmbed('Lie d\'abord ton compte principal avec `/link #TAG`.')] });
        }
        if (existing.altTags.includes(player.tag)) {
          return interaction.editReply({ embeds: [errorEmbed(`\`${player.tag}\` est déjà dans tes comptes secondaires.`)] });
        }
        existing.altTags.push(player.tag);
        await existing.save();

        return interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(embedColorGreen)
              .setTitle('✅ Compte secondaire ajouté')
              .setDescription(`**${player.name}** \`${player.tag}\` — TH${player.townHallLevel}`)
              .addFields({ name: '📋 Tes comptes', value: [existing.cocTag, ...existing.altTags].map((t, i) => `\`${i === 0 ? 'Principal' : `Alt ${i}`}\` ${t}`).join('\n') })
              .setFooter({ text: footerText }),
          ],
        });
      }

      // Compte principal
      if (existing) {
        // Mise à jour
        existing.cocTag = player.tag;
        existing.playerName = player.name;
        existing.townHallLevel = player.townHallLevel;
        existing.linkedAt = new Date();
        await existing.save();
      } else {
        await LinkedPlayer.create({
          discordId: interaction.user.id,
          guildId: interaction.guildId,
          cocTag: player.tag,
          playerName: player.name,
          townHallLevel: player.townHallLevel,
        });
      }

      const embed = new EmbedBuilder()
        .setColor(embedColorGreen)
        .setTitle('✅ Compte lié avec succès !')
        .setThumbnail(player.league?.iconUrls?.medium || null)
        .addFields(
          { name: '👤 Joueur', value: `**${player.name}** \`${player.tag}\``, inline: true },
          { name: '🏰 TH', value: `TH${player.townHallLevel}`, inline: true },
          { name: '🏆 Trophées', value: `${player.trophies}`, inline: true },
          { name: '🏅 Ligue', value: `${player.league?.name || 'Non classé'}`, inline: true },
        )
        .setDescription(
          `Ton compte CoC est maintenant lié !\n` +
          `Utilise \`/profil\` **sans tag** pour voir tes stats.\n` +
          `Ajoute des comptes secondaires avec \`/link #TAG secondaire:True\``
        )
        .setFooter({ text: footerText });

      await interaction.editReply({ embeds: [embed] });

    } catch (err) {
      console.error(err);
      await interaction.editReply({ embeds: [errorEmbed(`Joueur introuvable : \`${tag}\`. Vérifie le tag !`)] });
    }
  },
};
