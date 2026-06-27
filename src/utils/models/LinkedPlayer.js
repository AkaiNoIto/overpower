const { Schema, model } = require('mongoose');

const linkedPlayerSchema = new Schema({
  discordId: { type: String, required: true },
  guildId:   { type: String, required: true },
  cocTag:    { type: String, required: true },       // Tag principal
  altTags:   { type: [String], default: [] },        // Comptes secondaires
  playerName: { type: String, default: null },       // Nom CoC au moment de la liaison
  townHallLevel: { type: Number, default: null },
  verified:  { type: Boolean, default: false },      // Vérification via API token
  linkedAt:  { type: Date, default: Date.now },
});

// Un seul compte principal par membre par serveur
linkedPlayerSchema.index({ discordId: 1, guildId: 1 }, { unique: true });

module.exports = model('LinkedPlayer', linkedPlayerSchema);
