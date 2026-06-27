const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { embedColor, footerText } = require('../../utils/embeds');

const CATEGORIES = {
  clash: {
    emoji: '⚔️', label: 'Clash of Clans',
    commands: [
      { name: '/profil', desc: 'Profil d\'un joueur' },
      { name: '/clan', desc: 'Stats d\'un clan' },
      { name: '/war', desc: 'Guerre en cours' },
      { name: '/capital', desc: 'Capital de clan + raid stats' },
      { name: '/roster', desc: 'Liste des membres d\'un clan' },
      { name: '/cwl', desc: 'Groupe Ligue de Guerre de Clan' },
    ],
  },
  musique: {
    emoji: '🎵', label: 'Musique (SoundCloud)',
    commands: [
      { name: '/play', desc: 'Jouer une musique' },
      { name: '/skip', desc: 'Passer au titre suivant' },
      { name: '/stop', desc: 'Arrêter et vider la file' },
      { name: '/pause', desc: 'Pause / Reprendre' },
      { name: '/volume', desc: 'Régler le volume' },
      { name: '/queue', desc: 'Voir la file d\'attente' },
      { name: '/nowplaying', desc: 'Titre en cours' },
      { name: '/loop', desc: 'Mode de répétition' },
    ],
  },
  moderation: {
    emoji: '🛡️', label: 'Modération',
    commands: [
      { name: '/warn', desc: 'Avertir un membre' },
      { name: '/mute', desc: 'Mute (timeout) un membre' },
      { name: '/kick', desc: 'Expulser un membre' },
      { name: '/ban', desc: 'Bannir un membre' },
      { name: '/unban', desc: 'Débannir un utilisateur' },
      { name: '/infractions', desc: 'Voir les infractions d\'un membre' },
      { name: '/clear', desc: 'Supprimer des messages en masse' },
    ],
  },
  tickets: {
    emoji: '🎫', label: 'Tickets',
    commands: [
      { name: '/ticket-panel', desc: 'Envoie le panel de tickets (Admin)' },
    ],
  },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('aide')
    .setDescription('📖 Affiche l\'aide du bot OVERPOWER'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('⚔️ OVERPOWER Bot — Aide')
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setDescription('Bienvenue sur le bot officiel du serveur **OVERPOWER** !\nUtilise le menu ci-dessous pour explorer les catégories.\n\u200B')
      .addFields(
        Object.values(CATEGORIES).map((cat) => ({
          name: `${cat.emoji} ${cat.label}`,
          value: `${cat.commands.length} commandes`,
          inline: true,
        }))
      )
      .setFooter({ text: footerText });

    const select = new StringSelectMenuBuilder()
      .setCustomId('help_category')
      .setPlaceholder('📂 Choisir une catégorie...')
      .addOptions(
        Object.entries(CATEGORIES).map(([key, cat]) => ({
          label: cat.label,
          value: key,
          emoji: cat.emoji,
          description: `${cat.commands.length} commandes disponibles`,
        }))
      );

    const row = new ActionRowBuilder().addComponents(select);
    const msg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

    const collector = msg.createMessageComponentCollector({ time: 60000 });
    collector.on('collect', async (i) => {
      if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ Ce menu n\'est pas pour toi.', ephemeral: true });
      const cat = CATEGORIES[i.values[0]];
      const catEmbed = new EmbedBuilder()
        .setColor(embedColor)
        .setTitle(`${cat.emoji} ${cat.label}`)
        .setDescription(cat.commands.map((c) => `\`${c.name}\` — ${c.desc}`).join('\n'))
        .setFooter({ text: footerText });
      await i.update({ embeds: [catEmbed], components: [row] });
    });

    collector.on('end', () => msg.edit({ components: [] }).catch(() => {}));
  },
};
