const { createJsonModel } = require('../jsonModel');

const Infraction = createJsonModel('infractions.json', () => ({
  guildId: null,
  userId: null,
  moderatorId: null,
  type: null, // 'warn' | 'mute' | 'kick' | 'ban'
  reason: 'Aucune raison fournie',
  duration: null, // ex: "1h", "7d"
  expiresAt: null,
  active: true,
  createdAt: Date.now(),
}));

module.exports = Infraction;
