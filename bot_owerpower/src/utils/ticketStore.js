const { readJSON, writeJSON } = require('./jsonStore');

const FILE = 'tickets.json';

/** Retourne tous les tickets (ouverts + fermés). */
function getAll() {
  return readJSON(FILE, []);
}

function saveAll(tickets) {
  writeJSON(FILE, tickets);
}

/** Trouve le ticket ouvert d'un utilisateur (ou null). */
function findOpenByUser(userId) {
  return getAll().find((t) => t.userId === userId && t.status === 'open') || null;
}

/**
 * Trouve un ticket par son salon. Si `status` est fourni, filtre aussi
 * sur ce statut (ex: 'open'), sinon retourne le ticket quel que soit son statut.
 */
function findByChannel(channelId, status = null) {
  const tickets = getAll();
  if (status) {
    return tickets.find((t) => t.channelId === channelId && t.status === status) || null;
  }
  return tickets.find((t) => t.channelId === channelId) || null;
}

/** Crée un nouveau ticket et le sauvegarde. */
function create({ ticketId, channelId, userId, type }) {
  const tickets = getAll();
  const ticket = {
    ticketId,
    channelId,
    userId,
    type,
    status: 'open',
    claimedBy: null,
    createdAt: new Date().toISOString(),
    closedAt: null,
    transcript: null,
  };
  tickets.push(ticket);
  saveAll(tickets);
  return ticket;
}

/** Met à jour un ticket existant (par ticketId) avec les champs fournis. */
function update(ticketId, patch) {
  const tickets = getAll();
  const idx = tickets.findIndex((t) => t.ticketId === ticketId);
  if (idx === -1) return null;
  tickets[idx] = { ...tickets[idx], ...patch };
  saveAll(tickets);
  return tickets[idx];
}

module.exports = { getAll, findOpenByUser, findByChannel, create, update };
