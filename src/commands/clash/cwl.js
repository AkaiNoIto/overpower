const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getCWLGroup } = require('../../utils/coc');
const { resolveClanTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cwl')
    .setDescription('🏅 Groupe CWL')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du clan (optionnel si clan lié)').setRequired(false)),
  cooldown: 10,
  async execute(interaction) {
    await interaction.deferReply();
    const tag = await resolveClanTag(interaction, 'tag');
    if (!tag) return interaction.editReply({ embeds: [errorEmbed('Aucun clan lié. Utilise `/lier-clan #TAG` ou précise un tag.')] });
    try {
      const group = await getCWLGroup(tag);
      if (!group?.clans) return interaction.editReply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('ℹ️ Aucun groupe CWL actif.').setFooter({ text: footerText })] });
      const embed = new EmbedBuilder().setColor(embedColor).setTitle('🏅 Groupe CWL')
        .addFields(
          { name: '🌍 Saison', value: group.season||'En cours', inline: true },
          { name: '⚔️ Taille', value: `${group.teamSize||'?'}v${group.teamSize||'?'}`, inline: true },
          { name: '🏯 Clans', value: group.clans.map((c,i)=>`\`${i+1}.\` **${c.name}** \`${c.tag}\``).join('\n'), inline: false },
          { name: '📅 Rounds', value: `${group.rounds?.length||0}`, inline: true },
        )
        .setFooter({ text: footerText }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('CWL non active ou clan privé.')] });
    }
  },
};
