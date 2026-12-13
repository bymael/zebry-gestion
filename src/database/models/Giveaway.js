const mongoose = require('mongoose');

const giveawaySchema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  channelId: { type: String, required: true },
  messageId: { type: String, required: true, unique: true },
  prize: { type: String, required: true },
  hostId: { type: String, required: true },
  endAt: { type: Date, required: true },
  ended: { type: Boolean, default: false },
  winners: { type: [String], default: [] },
  requirements: {
    roleId: String,
    minAccountAge: Number,
  },
}, { timestamps: true });

module.exports = mongoose.model('Giveaway', giveawaySchema);