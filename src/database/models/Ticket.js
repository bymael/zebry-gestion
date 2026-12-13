const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  channelId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  type: { type: String, enum: ['ticket', 'modmail'], default: 'ticket' },
  number: { type: Number, required: true },
  subject: { type: String, default: 'Sans sujet' },
  claimedBy: { type: String, default: null },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  participants: { type: [String], default: [] },
  rating: { type: Number, min: 1, max: 5 },
  ratedBy: String,
  transcript: { type: String, default: null },
  closedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);