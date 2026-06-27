const { createJsonModel } = require('../jsonModel');

const LinkedPlayer = createJsonModel('linked-players.json', () => ({
  discordId: null,
  guildId: null,
  cocTag: null,    // Tag principal
  altTags: [],      // Comptes secondaires
  playerName: null, // Nom CoC au moment de la liaison
  townHallLevel: null,
  verified: false,  // Vérification via API token
  linkedAt: Date.now(),
}));

module.exports = LinkedPlayer;
