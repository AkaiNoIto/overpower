const { Schema, model } = require('mongoose');

const guildConfigSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  clanTag: { type: String, default: null },          // Tag du clan principal
  clanTags: { type: [String], default: [] },         // Multi-clans (OVERPOWER 1, 2, 3...)
  linkedAt: { type: Date, default: null },
  linkedBy: { type: String, default: null },         // ID du mod qui a lié
});

module.exports = model('GuildConfig', guildConfigSchema);
