const { EmbedBuilder } = require('discord.js');
const { embedColor, footerText } = require('../utils/embeds');

function loadMusicEvents(client) {
  const distube = client.distube;

  distube.on('playSong', (queue, song) => {
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('🎵 Lecture en cours')
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: 'Titre', value: `[${song.name}](${song.url})`, inline: true },
        { name: 'Durée', value: song.formattedDuration, inline: true },
        { name: 'Demandé par', value: song.user.toString(), inline: true }
      )
      .setFooter({ text: footerText });
    queue.textChannel?.send({ embeds: [embed] });
  });

  distube.on('addSong', (queue, song) => {
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('➕ Ajouté à la file')
      .setDescription(`**[${song.name}](${song.url})** par ${song.user}`)
      .setFooter({ text: footerText });
    queue.textChannel?.send({ embeds: [embed] });
  });

  distube.on('addList', (queue, playlist) => {
    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle('📋 Playlist ajoutée')
      .setDescription(`**${playlist.name}** — ${playlist.songs.length} titres`)
      .setFooter({ text: footerText });
    queue.textChannel?.send({ embeds: [embed] });
  });

  distube.on('finish', (queue) => {
    queue.textChannel?.send({
      embeds: [
        new EmbedBuilder()
          .setColor(embedColor)
          .setDescription('✅ File de lecture terminée. Déconnexion.')
          .setFooter({ text: footerText }),
      ],
    });
  });

  distube.on('error', (channel, err) => {
    console.error('DisTube error:', err);
    channel?.send(`❌ Erreur musique : \`${err.message}\``);
  });

  distube.on('disconnect', (queue) => {
    queue.textChannel?.send('👋 Déconnecté du salon vocal.');
  });

  console.log('  🎵 Music events chargés');
}

module.exports = { loadMusicEvents };
