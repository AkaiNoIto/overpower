// Ce fichier réexporte toutes les commandes musique depuis _music.js
// pour que le commandHandler les charge individuellement

const music = require('./_music');

// Écriture dynamique des fichiers — cf. README
// Chaque commande est exportée comme module Discord.js standard
module.exports = music.play;
