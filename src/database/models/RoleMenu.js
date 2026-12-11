const mongoose = require('mongoose');

const roleMenuSchema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  channelId: { type: String, required: true },
  messageId: { type: String, required: true, unique: true },
  title: { type: String, default: 'Choisis tes rôles' },
  description: { type: String, default: 'Sélectionne les rôles que tu souhaites.' },
  mode: { type: String, enum: ['select', 'buttons', 'reactions'], default: 'select' },
  maxRoles: { type: Number, default: 1 },
  options: [{
    roleId: String,
    label: String,
    emoji: String,
    description: String,
    style: { type: String, default: 'Secondary' },
  }],
}, { timestamps: true });

module.exports = mongoose.model('RoleMenu', roleMenuSchema);