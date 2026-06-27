// ─────────────────────────────────────────────────────────
//  MUSIQUE — SoundCloud via DisTube
//  Fichier unique regroupant toutes les commandes musique
// ─────────────────────────────────────────────────────────

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { embedColor, errorEmbed, successEmbed, footerText } = require('../../utils/embeds');

// Helper : vérifie que l'utilisateur est en vocal
function checkVoice(interaction) {
  if (!interaction.member.voice.channel) {
    return interaction.reply({ embeds: [errorEmbed('Tu dois être dans un salon vocal !')], ephemeral: true });
  }
  return null;
}

// ──────────────────────────────────────────────────────────
//  /play
// ──────────────────────────────────────────────────────────
const play = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('🎵 Joue une musique depuis SoundCloud')
    .addStringOption((o) => o.setName('query').setDescription('Nom ou URL SoundCloud').setRequired(true)),
  async execute(interaction, client) {
    const err = checkVoice(interaction);
    if (err) return;
    await interaction.deferReply();
    const query = interaction.options.getString('query');
    try {
      await client.distube.play(interaction.member.voice.channel, query, {
        member: interaction.member,
        textChannel: interaction.channel,
      });
      await interaction.editReply({ embeds: [successEmbed(`Recherche de **${query}** en cours…`)] });
    } catch (e) {
      await interaction.editReply({ embeds: [errorEmbed(`Erreur : ${e.message}`)] });
    }
  },
};

// ──────────────────────────────────────────────────────────
//  /skip
// ──────────────────────────────────────────────────────────
const skip = {
  data: new SlashCommandBuilder().setName('skip').setDescription('⏭️ Passe à la musique suivante'),
  async execute(interaction, client) {
    const err = checkVoice(interaction);
    if (err) return;
    const queue = client.distube.getQueue(interaction.guild);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    try {
      await queue.skip();
      await interaction.reply({ embeds: [successEmbed('Musique passée !')] });
    } catch (e) {
      await interaction.reply({ embeds: [errorEmbed(e.message)], ephemeral: true });
    }
  },
};

// ──────────────────────────────────────────────────────────
//  /stop
// ──────────────────────────────────────────────────────────
const stop = {
  data: new SlashCommandBuilder().setName('stop').setDescription('⏹️ Arrête la musique et vide la file'),
  async execute(interaction, client) {
    const err = checkVoice(interaction);
    if (err) return;
    const queue = client.distube.getQueue(interaction.guild);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    queue.stop();
    await interaction.reply({ embeds: [successEmbed('Lecture arrêtée et file vidée.')] });
  },
};

// ──────────────────────────────────────────────────────────
//  /pause / /resume
// ──────────────────────────────────────────────────────────
const pause = {
  data: new SlashCommandBuilder().setName('pause').setDescription('⏸️ Met en pause / reprend la lecture'),
  async execute(interaction, client) {
    const err = checkVoice(interaction);
    if (err) return;
    const queue = client.distube.getQueue(interaction.guild);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    if (queue.paused) {
      queue.resume();
      await interaction.reply({ embeds: [successEmbed('Lecture reprise !')] });
    } else {
      queue.pause();
      await interaction.reply({ embeds: [successEmbed('Lecture mise en pause.')] });
    }
  },
};

// ──────────────────────────────────────────────────────────
//  /volume
// ──────────────────────────────────────────────────────────
const volume = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('🔊 Change le volume (1–100)')
    .addIntegerOption((o) => o.setName('niveau').setDescription('Volume entre 1 et 100').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction, client) {
    const err = checkVoice(interaction);
    if (err) return;
    const queue = client.distube.getQueue(interaction.guild);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    const vol = interaction.options.getInteger('niveau');
    queue.setVolume(vol);
    await interaction.reply({ embeds: [successEmbed(`Volume réglé à **${vol}%**`)] });
  },
};

// ──────────────────────────────────────────────────────────
//  /queue
// ──────────────────────────────────────────────────────────
const queue = {
  data: new SlashCommandBuilder().setName('queue').setDescription('📋 Affiche la file d\'attente'),
  async execute(interaction, client) {
    const q = client.distube.getQueue(interaction.guild);
    if (!q) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });

    const songs = q.songs.slice(0, 10);
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('📋 File d\'attente')
      .setDescription(
        songs.map((s, i) =>
          i === 0
            ? `▶️ **[${s.name}](${s.url})** — ${s.formattedDuration} (en cours)`
            : `\`${i}.\` [${s.name}](${s.url}) — ${s.formattedDuration}`
        ).join('\n')
      )
      .addFields({ name: '🎵 Total', value: `${q.songs.length} titres`, inline: true }, { name: '🔊 Volume', value: `${q.volume}%`, inline: true })
      .setFooter({ text: footerText });

    await interaction.reply({ embeds: [embed] });
  },
};

// ──────────────────────────────────────────────────────────
//  /nowplaying
// ──────────────────────────────────────────────────────────
const nowplaying = {
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('🎵 Affiche la musique en cours'),
  async execute(interaction, client) {
    const q = client.distube.getQueue(interaction.guild);
    if (!q) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    const song = q.songs[0];
    const elapsed = Math.floor(q.currentTime);
    const total = song.duration;
    const barLen = 20;
    const filled = Math.round((elapsed / total) * barLen);
    const bar = '▬'.repeat(filled) + '🔘' + '▬'.repeat(barLen - filled);

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('🎵 En cours de lecture')
      .setThumbnail(song.thumbnail)
      .setDescription(`**[${song.name}](${song.url})**`)
      .addFields(
        { name: '⏱️ Progression', value: `\`${bar}\`\n\`${formatTime(elapsed)} / ${song.formattedDuration}\``, inline: false },
        { name: '👤 Demandé par', value: song.user.toString(), inline: true },
        { name: '🔊 Volume', value: `${q.volume}%`, inline: true },
        { name: '🔁 Répétition', value: q.repeatMode === 2 ? 'File' : q.repeatMode === 1 ? 'Titre' : 'Off', inline: true },
      )
      .setFooter({ text: footerText });

    await interaction.reply({ embeds: [embed] });
  },
};

function formatTime(s) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

// ──────────────────────────────────────────────────────────
//  /loop
// ──────────────────────────────────────────────────────────
const loop = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('🔁 Change le mode de répétition')
    .addStringOption((o) =>
      o.setName('mode').setDescription('Mode').setRequired(true)
        .addChoices({ name: 'Off', value: '0' }, { name: 'Titre', value: '1' }, { name: 'File', value: '2' })
    ),
  async execute(interaction, client) {
    const q = client.distube.getQueue(interaction.guild);
    if (!q) return interaction.reply({ embeds: [errorEmbed('Aucune musique en lecture.')], ephemeral: true });
    const mode = parseInt(interaction.options.getString('mode'));
    q.setRepeatMode(mode);
    const labels = ['🔇 Répétition désactivée', '🔂 Répétition du titre activée', '🔁 Répétition de la file activée'];
    await interaction.reply({ embeds: [successEmbed(labels[mode])] });
  },
};

module.exports = { play, skip, stop, pause, volume, queue, nowplaying, loop };
