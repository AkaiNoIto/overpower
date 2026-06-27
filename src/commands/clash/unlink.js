const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const LinkedPlayer = require('../../utils/models/LinkedPlayer');
const { embedColorGreen, embedColorRed, errorEmbed, successEmbed, footerText } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlink')
    .setDescription('🔓 Délie ton compte Clash of Clans')
    .addStringOption((o) =>
      o.setName('tag').setDescription('Tag à supprimer (laisse vide = supprime tout)').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const tag = interaction.options.getString('tag');
    const linked = await LinkedPlayer.findOne({ discordId: interaction.user.id, guildId: interaction.guildId });

    if (!linked) {
      return interaction.editReply({ embeds: [errorEmbed('Aucun compte lié trouvé.')] });
    }

    if (!tag) {
      // Suppression totale
      await LinkedPlayer.deleteOne({ discordId: interaction.user.id, guildId: interaction.guildId });
      return interaction.editReply({ embeds: [successEmbed('Tous tes comptes CoC ont été déliés.')] });
    }

    const formattedTag = tag.toUpperCase().startsWith('#') ? tag.toUpperCase() : '#' + tag.toUpperCase();

    if (linked.cocTag === formattedTag) {
      if (linked.altTags.length > 0) {
        // Promouvoir le premier alt en principal
        linked.cocTag = linked.altTags.shift();
        await linked.save();
        return interaction.editReply({ embeds: [new EmbedBuilder().setColor(embedColorGreen).setDescription(`✅ Compte principal délié. Nouveau principal : \`${linked.cocTag}\``).setFooter({ text: footerText })] });
      } else {
        await LinkedPlayer.deleteOne({ discordId: interaction.user.id, guildId: interaction.guildId });
        return interaction.editReply({ embeds: [successEmbed('Compte délié.')] });
      }
    }

    const idx = linked.altTags.indexOf(formattedTag);
    if (idx === -1) return interaction.editReply({ embeds: [errorEmbed(`Tag \`${formattedTag}\` non trouvé dans tes comptes.`)] });

    linked.altTags.splice(idx, 1);
    await linked.save();
    return interaction.editReply({ embeds: [successEmbed(`Compte secondaire \`${formattedTag}\` délié.`)] });
  },
};
