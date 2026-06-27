const { EmbedBuilder } = require('discord.js');

const embedColor = 0xe8a020;       // Orange OVERPOWER
const embedColorRed = 0xe74c3c;    // Erreur
const embedColorGreen = 0x2ecc71; // Succès
const footerText = '⚔️ OVERPOWER | Clash of Clans';

/**
 * Embed de succès simple
 */
function successEmbed(description) {
  return new EmbedBuilder()
    .setColor(embedColorGreen)
    .setDescription(`✅ ${description}`)
    .setFooter({ text: footerText });
}

/**
 * Embed d'erreur simple
 */
function errorEmbed(description) {
  return new EmbedBuilder()
    .setColor(embedColorRed)
    .setDescription(`❌ ${description}`)
    .setFooter({ text: footerText });
}

/**
 * Embed info (orange OVERPOWER)
 */
function infoEmbed(title, description = null) {
  const e = new EmbedBuilder()
    .setColor(embedColor)
    .setTitle(title)
    .setFooter({ text: footerText });
  if (description) e.setDescription(description);
  return e;
}

module.exports = { embedColor, embedColorRed, embedColorGreen, footerText, successEmbed, errorEmbed, infoEmbed };
