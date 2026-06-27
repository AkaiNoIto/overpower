const { Schema, model } = require('mongoose');

const infractionSchema = new Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  moderatorId: { type: String, required: true },
  type: { type: String, enum: ['warn', 'mute', 'kick', 'ban'], required: true },
  reason: { type: String, default: 'Aucune raison fournie' },
  duration: { type: String, default: null }, // ex: "1h", "7d"
  expiresAt: { type: Date, default: null },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Infraction', infractionSchema);
