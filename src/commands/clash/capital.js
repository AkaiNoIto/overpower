const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getClanCapital, getClan } = require('../../utils/coc');
const { resolveClanTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('capital')
    .setDescription('🏙️ Capital de clan + Raid Weekend')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du clan (optionnel si clan lié)').setRequired(false)),
  cooldown: 10,
  async execute(interaction) {
    await interaction.deferReply();
    const tag = await resolveClanTag(interaction, 'tag');
    if (!tag) return interaction.editReply({ embeds: [errorEmbed('Aucun clan lié. Utilise `/lier-clan #TAG` ou précise un tag.')] });
    try {
      const [clan, raidData] = await Promise.all([getClan(tag), getClanCapital(tag)]);
      const season = raidData.items?.[0];
      const embed = new EmbedBuilder().setColor(embedColor)
        .setTitle(`🏙️ Capital — ${clan.name}`).setThumbnail(clan.badgeUrls?.medium || null)
        .addFields(
          { name: '🏆 Ligue Capital', value: clan.capitalLeague?.name || 'Non classé', inline: true },
          { name: '🏅 Points Capital', value: `${clan.clanCapitalPoints||0}`, inline: true },
        );
      if (season) {
        embed.addFields(
          { name: '\u200B', value: '**📅 Dernier Raid Weekend**', inline: false },
          { name: '⚔️ Attaques', value: `${season.totalAttacks||0}`, inline: true },
          { name: '🏙️ Districts détruits', value: `${season.enemyDistrictsDestroyed||0}`, inline: true },
          { name: '💰 Capital pillé', value: `${season.capitalTotalLoot||0}`, inline: true },
        );
        const top = season.members?.sort((a,b)=>(b.capitalResourcesLooted||0)-(a.capitalResourcesLooted||0)).slice(0,5);
        if (top?.length) embed.addFields({ name: '🏆 Top pillards', value: top.map((m,i)=>`**${i+1}.** ${m.name} — ${m.capitalResourcesLooted} 💰`).join('\n'), inline: false });
      }
      embed.setFooter({ text: footerText }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed(`Impossible de charger le capital.`)] });
    }
  },
};
