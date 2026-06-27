const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlayer } = require('../../utils/coc');
const LinkedPlayer = require('../../utils/models/LinkedPlayer');
const { embedColor, errorEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('whoami')
    .setDescription('👤 Affiche tes comptes CoC liés')
    .addUserOption((o) =>
      o.setName('membre').setDescription('Voir les comptes d\'un autre membre').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: !interaction.options.getUser('membre') });
    const targetUser = interaction.options.getUser('membre') || interaction.user;
    const linked = await LinkedPlayer.findOne({ discordId: targetUser.id, guildId: interaction.guildId });

    if (!linked) {
      const msg = targetUser.id === interaction.user.id
        ? 'Tu n\'as pas de compte CoC lié. Utilise `/link #TAG` !'
        : `${targetUser.username} n'a pas de compte CoC lié.`;
      return interaction.editReply({ embeds: [errorEmbed(msg)] });
    }

    // Fetch tous les comptes en parallèle
    const allTags = [linked.cocTag, ...linked.altTags];
    const players = await Promise.allSettled(allTags.map((t) => getPlayer(t)));

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`🔗 Comptes liés — ${targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: footerText })
      .setTimestamp();

    const fields = players.map((result, i) => {
      const label = i === 0 ? '👑 Principal' : `🔸 Secondaire ${i}`;
      if (result.status === 'fulfilled') {
        const p = result.value;
        return {
          name: `${label} — ${p.name}`,
          value: `\`${p.tag}\` | TH${p.townHallLevel} | 🏆 ${p.trophies} | ${p.league?.name || 'Non classé'}`,
          inline: false,
        };
      } else {
        return { name: `${label}`, value: `\`${allTags[i]}\` — *Données indisponibles*`, inline: false };
      }
    });

    embed.addFields(fields);
    embed.setDescription(`**${fields.length}** compte(s) lié(s)\nLié le <t:${Math.floor(linked.linkedAt / 1000)}:D>`);

    await interaction.editReply({ embeds: [embed] });
  },
};
