const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getClan } = require('../../utils/coc');
const { resolveClanTag } = require('../../utils/resolvers');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');
const ROLES = { leader: '👑', coLeader: '⚡', admin: '🔷', member: '👤' };

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roster')
    .setDescription('📋 Roster du clan')
    .addStringOption((o) => o.setName('tag').setDescription('Tag du clan (optionnel si clan lié)').setRequired(false))
    .addStringOption((o) => o.setName('tri').setDescription('Tri').setRequired(false)
      .addChoices({ name: 'Trophées', value: 'trophies' }, { name: 'TH', value: 'th' }, { name: 'Dons', value: 'donations' }, { name: 'Rôle', value: 'role' })),
  cooldown: 10,
  async execute(interaction) {
    await interaction.deferReply();
    const tag = await resolveClanTag(interaction, 'tag');
    if (!tag) return interaction.editReply({ embeds: [errorEmbed('Aucun clan lié. Utilise `/lier-clan #TAG` ou précise un tag.')] });
    const tri = interaction.options.getString('tri') || 'trophies';
    try {
      const clan = await getClan(tag);
      let members = [...(clan.memberList||[])];
      if (tri === 'trophies') members.sort((a,b)=>b.trophies-a.trophies);
      else if (tri === 'th') members.sort((a,b)=>b.townHallLevel-a.townHallLevel);
      else if (tri === 'donations') members.sort((a,b)=>b.donations-a.donations);
      else { const o={leader:0,coLeader:1,admin:2,member:3}; members.sort((a,b)=>o[a.role]-o[b.role]); }
      const lines = members.slice(0,15).map((m,i)=>`\`${String(i+1).padStart(2,' ')}\` ${ROLES[m.role]||'?'} **${m.name}** — TH${m.townHallLevel} · 🏆${m.trophies} · 🎁${m.donations}`);
      const embed = new EmbedBuilder().setColor(embedColor)
        .setTitle(`📋 Roster — ${clan.name} (${clan.members}/50)`).setThumbnail(clan.badgeUrls?.medium||null)
        .setDescription(lines.join('\n')).setFooter({ text: `${footerText} | Tri: ${tri}` }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Impossible de charger le roster.')] });
    }
  },
};
