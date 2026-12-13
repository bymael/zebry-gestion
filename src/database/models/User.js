const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: { type: String, unique: true, required: true },
  sanctions: [{
    type: String,
    reason: String,
    moderatorId: String,
    guildId: String,
    createdAt: { type: Date, default: Date.now },
  }],
});

module.exports = mongoose.model('User', userSchema);