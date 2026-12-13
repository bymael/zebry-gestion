const mongoose = require('mongoose');

const captchaSchema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  code: { type: String },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: 600 },
});

captchaSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Captcha', captchaSchema);