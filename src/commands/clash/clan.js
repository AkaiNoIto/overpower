const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getClan } = require('../../utils/coc');
const { resolveClanTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');
const WAR_FREQ = { always: 'Toujours', moreThanOncePerWeek: 'Plus d\'1x/sem', oncePerWeek: '1x/sem', lessThanOncePerWeek: 'Moins d\'1x/sem', never: 'Jamais', unknown: 'Inconnu' };

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clan')
    .setDescription('🏯 Stats du clan (clan du serveur si lié)')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du clan (optionnel si clan lié)').setRequired(false)),
  cooldown: 5,
  async execute(interaction) {
    await interaction.deferReply();
    const tag = await resolveClanTag(interaction, 'tag');
    if (!tag) return interaction.editReply({ embeds: [errorEmbed('Aucun clan lié. Utilise `/lier-clan #TAG` ou précise un tag.')] });
    try {
      const clan = await getClan(tag);
      const embed = new EmbedBuilder().setColor(embedColor)
        .setTitle(`🏯 ${clan.name}`).setThumbnail(clan.badgeUrls?.medium || null)
        .setDescription(clan.description || '*Aucune description*')
        .addFields(
          { name: '🏷️ Tag', value: `\`${clan.tag}\``, inline: true },
          { name: '👑 Chef', value: clan.memberList?.find(m => m.role === 'leader')?.name || '?', inline: true },
          { name: '👥 Membres', value: `${clan.members}/50`, inline: true },
          { name: '🏆 Points', value: `${clan.clanPoints}`, inline: true },
          { name: '🏅 Niveau', value: `Niv. ${clan.clanLevel}`, inline: true },
          { name: '⚔️ Guerres', value: WAR_FREQ[clan.warFrequency] || '?', inline: true },
          { name: '🥇 Série', value: `${clan.warWinStreak} victoires`, inline: true },
          { name: '📊 Victoires/Défaites/Nuls', value: `✅ ${clan.warWins} | ❌ ${clan.warLosses||0} | 🤝 ${clan.warTies||0}`, inline: false },
          { name: '🔒 Type', value: clan.type === 'open' ? '🟢 Ouvert' : clan.type === 'inviteOnly' ? '🟡 Sur invitation' : '🔴 Fermé', inline: true },
          { name: '🏰 TH requis', value: `TH${clan.requiredTownhallLevel||1}+`, inline: true },
        )
        .setFooter({ text: footerText }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed(`Clan introuvable : \`${tag}\``)] });
    }
  },
};
