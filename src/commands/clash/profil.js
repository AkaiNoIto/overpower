const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlayer, leagueEmoji } = require('../../utils/coc');
const { resolvePlayerTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profil')
    .setDescription('⚔️ Affiche le profil d\'un joueur (ton compte si lié)')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du joueur (optionnel si compte lié)').setRequired(false))
    .addUserOption((o) => o.setName('membre').setDescription('Voir le profil d\'un membre Discord').setRequired(false)),

  cooldown: 5,

  async execute(interaction) {
    await interaction.deferReply();

    // Priorité : @membre Discord > tag arg > compte lié
    let tag = null;
    const mentionned = interaction.options.getUser('membre');
    if (mentionned) {
      const { LinkedPlayer } = require('../../utils/models/LinkedPlayer');
      const linked = await require('../../utils/models/LinkedPlayer').findOne({ discordId: mentionned.id, guildId: interaction.guildId });
      tag = linked?.cocTag || null;
      if (!tag) return interaction.editReply({ embeds: [errorEmbed(`${mentionned.username} n'a pas de compte CoC lié.`)] });
    } else {
      tag = await resolvePlayerTag(interaction, 'tag');
    }

    if (!tag) {
      return interaction.editReply({
        embeds: [errorEmbed('Aucun tag fourni. Utilise `/link #TAG` pour lier ton compte, ou précise un tag.')],
      });
    }

    try {
      const player = await getPlayer(tag);
      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setTitle(`${leagueEmoji(player.league?.name)} ${player.name}`)
        .setURL(`https://link.clashofclans.com/en?action=OpenPlayerProfile&tag=${encodeURIComponent(player.tag)}`)
        .setThumbnail(player.league?.iconUrls?.medium || null)
        .addFields(
          { name: '🏷️ Tag', value: `\`${player.tag}\``, inline: true },
          { name: '⭐ XP', value: `Niv. ${player.expLevel}`, inline: true },
          { name: '🏰 Hôtel de Ville', value: `TH${player.townHallLevel}`, inline: true },
          { name: '🏆 Trophées', value: `${player.trophies} (Max: ${player.bestTrophies})`, inline: true },
          { name: '🏅 Ligue', value: player.league?.name || 'Non classé', inline: true },
          { name: '⚡ War Stars', value: `${player.warStars}`, inline: true },
          { name: '⚔️ Attaques', value: `${player.attackWins}`, inline: true },
          { name: '🛡️ Défenses', value: `${player.defenseWins}`, inline: true },
          { name: '🎁 Dons', value: `${player.donations} envoyés / ${player.donationsReceived} reçus`, inline: false },
        );

      if (player.clan) embed.addFields({ name: '🏯 Clan', value: `${player.clan.name} \`${player.clan.tag}\``, inline: false });

      const heroes = player.heroes?.filter(h => h.village === 'home') || [];
      if (heroes.length) embed.addFields({ name: '🦸 Héros', value: heroes.map(h => `**${h.name}**: Niv. ${h.level}`).join(' | '), inline: false });

      embed.setFooter({ text: footerText }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });

    } catch (err) {
      console.error(err);
      await interaction.editReply({ embeds: [errorEmbed(`Joueur introuvable avec le tag \`${tag}\`.`)] });
    }
  },
};
