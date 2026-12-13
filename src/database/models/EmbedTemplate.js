const mongoose = require('mongoose');

const embedSchema = new mongoose.Schema({
  guildId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  data: {
    title: String,
    description: String,
    color: String,
    footer: String,
    image: String,
    thumbnail: String,
    author: String,
    authorIcon: String,
    fields: [{ name: String, value: String, inline: Boolean }],
  },
  createdBy: String,
}, { timestamps: true });

embedSchema.index({ guildId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('EmbedTemplate', embedSchema);