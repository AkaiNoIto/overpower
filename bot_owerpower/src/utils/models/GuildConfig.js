const { createJsonModel } = require('../jsonModel');

const GuildConfig = createJsonModel('guild-configs.json', () => ({
  guildId: null,
  clanTag: null,   // Tag du clan principal
  clanTags: [],     // Multi-clans (OVERPOWER 1, 2, 3...)
  linkedAt: null,
  linkedBy: null,  // ID du mod qui a lié
}));

module.exports = GuildConfig;
