const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getCurrentWar } = require('../../utils/coc');
const { resolveClanTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');

function warState(state) {
  const s = { notInWar: '😴 Pas en guerre', preparation: '🔧 Préparation', inWar: '⚔️ En cours', warEnded: '✅ Terminée' };
  return s[state] || state;
}

function timeLeft(endTime) {
  if (!endTime) return 'N/A';
  const end = new Date(endTime.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})\.(\d{3})Z/, '$1-$2-$3T$4:$5:$6.$7Z'));
  const diff = end - Date.now();
  if (diff < 0) return 'Terminée';
  const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}min`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('war')
    .setDescription('⚔️ Guerre en cours (clan du serveur si lié)')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du clan (optionnel si clan lié)').setRequired(false)),
  cooldown: 10,
  async execute(interaction) {
    await interaction.deferReply();
    const tag = await resolveClanTag(interaction, 'tag');
    if (!tag) return interaction.editReply({ embeds: [errorEmbed('Aucun clan lié. Utilise `/lier-clan #TAG` ou précise un tag.')] });

    try {
      const war = await getCurrentWar(tag);
      if (war.state === 'notInWar') return interaction.editReply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('😴 Ce clan n\'est pas en guerre.').setFooter({ text: footerText })] });

      const us = war.clan, them = war.opponent;
      const embed = new EmbedBuilder().setColor(embedColor)
        .setTitle(`⚔️ ${us.name} vs ${them.name}`)
        .setThumbnail(us.badgeUrls?.medium || null)
        .addFields(
          { name: '📊 État', value: warState(war.state), inline: true },
          { name: '👥 Taille', value: `${war.teamSize}v${war.teamSize}`, inline: true },
          { name: '⏳ Temps restant', value: timeLeft(war.endTime), inline: true },
          { name: `🏆 ${us.name}`, value: `⭐ ${us.stars||0}\n💥 ${(us.destructionPercentage||0).toFixed(2)}%\n🗡️ ${us.attacks||0}/${(war.teamSize||0)*2}`, inline: true },
          { name: `🏰 ${them.name}`, value: `⭐ ${them.stars||0}\n💥 ${(them.destructionPercentage||0).toFixed(2)}%\n🗡️ ${them.attacks||0}/${(war.teamSize||0)*2}`, inline: true },
          { name: '📈 Score', value: (us.stars||0) > (them.stars||0) ? `✅ **${us.name} mène**` : (us.stars||0) < (them.stars||0) ? `❌ **${them.name} mène**` : '🤝 **Égalité**', inline: false },
        )
        .setFooter({ text: footerText }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed(`Impossible de récupérer la guerre. Le clan est peut-être privé.`)] });
    }
  },
};
