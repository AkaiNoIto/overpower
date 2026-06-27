const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const LinkedPlayer = require('../../utils/models/LinkedPlayer');
const { embedColor, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('membres-lies')
    .setDescription('📋 Liste tous les membres avec leur compte CoC lié')
    .addStringOption((o) =>
      o.setName('filtre').setDescription('Filtre').setRequired(false)
        .addChoices(
          { name: '✅ Liés seulement', value: 'linked' },
          { name: '❌ Non liés seulement', value: 'unlinked' },
          { name: '🏰 Par TH', value: 'th' },
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 10,

  async execute(interaction) {
    await interaction.deferReply();
    const filtre = interaction.options.getString('filtre') || 'linked';

    // Récupère tous les liens du serveur
    const links = await LinkedPlayer.find({ guildId: interaction.guildId });
    const linkedMap = new Map(links.map((l) => [l.discordId, l]));

    // Récupère les membres Discord
    await interaction.guild.members.fetch();
    const members = interaction.guild.members.cache.filter((m) => !m.user.bot);

    if (filtre === 'unlinked') {
      const unlinked = members.filter((m) => !linkedMap.has(m.id));
      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setTitle(`❌ Membres sans compte CoC lié (${unlinked.size})`)
        .setDescription(
          unlinked.size === 0
            ? '✅ Tous les membres ont un compte lié !'
            : [...unlinked.values()].slice(0, 25).map((m) => `• ${m} (${m.user.tag})`).join('\n')
        )
        .setFooter({ text: footerText })
        .setTimestamp();
      return interaction.editReply({ embeds: [embed] });
    }

    // Membres liés, triés par TH si demandé
    let linked = [...linkedMap.values()];
    if (filtre === 'th') linked.sort((a, b) => (b.townHallLevel || 0) - (a.townHallLevel || 0));

    const lines = linked.slice(0, 20).map((l) => {
      const member = members.get(l.discordId);
      const alts = l.altTags.length > 0 ? ` *(+${l.altTags.length} alt)*` : '';
      const th = l.townHallLevel ? `TH${l.townHallLevel}` : 'TH?';
      return `• ${member ? member : `<@${l.discordId}>`} → \`${l.cocTag}\` [${th}] **${l.playerName || '?'}**${alts}`;
    });

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`🔗 Membres liés — ${linked.length}/${members.size}`)
      .setDescription(lines.length ? lines.join('\n') : '*Aucun membre lié*')
      .addFields({
        name: '📊 Statistiques',
        value: `Liés : **${linked.length}** | Non liés : **${members.size - linked.length}** | Taux : **${Math.round((linked.length / members.size) * 100)}%**`,
      })
      .setFooter({ text: `${footerText} | Affichage : 20 max` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
