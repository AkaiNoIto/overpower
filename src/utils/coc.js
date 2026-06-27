const { Client: CocClient } = require('clashofclans.js');

let cocClient = null;

function getCocClient() {
  if (!cocClient) {
    cocClient = new CocClient({ keys: [process.env.COC_TOKEN] });
  }
  return cocClient;
}

/**
 * Formate un tag CoC (ajoute # si absent, majuscules)
 */
function formatTag(tag) {
  tag = tag.toUpperCase().trim();
  if (!tag.startsWith('#')) tag = '#' + tag;
  return tag;
}

/**
 * Récupère le profil d'un joueur
 */
async function getPlayer(tag) {
  return getCocClient().getPlayer(formatTag(tag));
}

/**
 * Récupère les infos d'un clan
 */
async function getClan(tag) {
  return getCocClient().getClan(formatTag(tag));
}

/**
 * Récupère la guerre en cours d'un clan
 */
async function getCurrentWar(tag) {
  return getCocClient().getCurrentWar(formatTag(tag));
}

/**
 * Récupère le capital de clan
 */
async function getClanCapital(tag) {
  return getCocClient().getClanCapitalRaidSeasons(formatTag(tag));
}

/**
 * Récupère les membres du clan (roster)
 */
async function getClanMembers(tag) {
  const clan = await getClan(tag);
  return clan.memberList || [];
}

/**
 * Récupère le groupe CWL
 */
async function getCWLGroup(tag) {
  return getCocClient().getClanWarLeagueGroup(formatTag(tag));
}

/**
 * Barre de progression visuelle
 */
function progressBar(current, max, length = 10) {
  const filled = Math.round((current / max) * length);
  return '█'.repeat(filled) + '░'.repeat(length - filled);
}

/**
 * Emoji selon la league
 */
function leagueEmoji(leagueName) {
  const leagues = {
    'Bronze League I': '🥉', 'Bronze League II': '🥉', 'Bronze League III': '🥉',
    'Silver League I': '🥈', 'Silver League II': '🥈', 'Silver League III': '🥈',
    'Gold League I': '🥇', 'Gold League II': '🥇', 'Gold League III': '🥇',
    'Crystal League I': '💎', 'Crystal League II': '💎', 'Crystal League III': '💎',
    'Master League I': '🏆', 'Master League II': '🏆', 'Master League III': '🏆',
    'Champion League I': '👑', 'Champion League II': '👑', 'Champion League III': '👑',
    'Titan League I': '⚡', 'Titan League II': '⚡', 'Titan League III': '⚡',
    'Legend League': '🌟',
    'Unranked': '❓',
  };
  return leagues[leagueName] || '❓';
}

module.exports = { getPlayer, getClan, getCurrentWar, getClanCapital, getClanMembers, getCWLGroup, formatTag, progressBar, leagueEmoji };
