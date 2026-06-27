const { Schema, model } = require('mongoose');

const ticketSchema = new Schema({
  ticketId: { type: String, required: true, unique: true },
  channelId: { type: String, required: true },
  userId: { type: String, required: true },
  type: {
    type: String,
    enum: ['support', 'recrutement', 'litige', 'partenariat', 'autre'],
    default: 'support',
  },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  claimedBy: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  transcript: { type: String, default: null },
});

module.exports = model('Ticket', ticketSchema);
