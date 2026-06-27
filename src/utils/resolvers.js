const GuildConfig = require('../models/GuildConfig');
const LinkedPlayer = require('../models/LinkedPlayer');

/**
 * Résout le tag d'un joueur :
 * 1. Argument slash command → prioritaire
 * 2. Liaison Discord de l'utilisateur
 * 3. null si rien trouvé
 */
async function resolvePlayerTag(interaction, optionName = 'tag') {
  const arg = interaction.options.getString(optionName);
  if (arg) return arg;

  const linked = await LinkedPlayer.findOne({
    discordId: interaction.user.id,
    guildId: interaction.guildId,
  });

  return linked?.cocTag || null;
}

/**
 * Résout le tag d'un clan :
 * 1. Argument slash command → prioritaire
 * 2. Clan principal lié au serveur
 * 3. null si rien trouvé
 */
async function resolveClanTag(interaction, optionName = 'tag') {
  const arg = interaction.options.getString(optionName);
  if (arg) return arg;

  const config = await GuildConfig.findOne({ guildId: interaction.guildId });
  return config?.clanTag || null;
}

/**
 * Résout la liste des clans liés au serveur (multi-clan)
 */
async function resolveAllClanTags(guildId) {
  const config = await GuildConfig.findOne({ guildId });
  return config?.clanTags || [];
}

module.exports = { resolvePlayerTag, resolveClanTag, resolveAllClanTags };
