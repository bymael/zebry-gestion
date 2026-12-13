const mongoose = require('mongoose');

const guildSchema = new mongoose.Schema({
  guildId: { type: String, unique: true, required: true },
  prefix: { type: String, default: process.env.DEFAULT_PREFIX || '+' },
  lang: { type: String, default: 'fr' },

  logs: {
    modlog: { channelId: String, enabled: { type: Boolean, default: false } },
    messagelog: { channelId: String, enabled: { type: Boolean, default: false } },
    voicelog: { channelId: String, enabled: { type: Boolean, default: false } },
    suggestionChannelId: String,
  },

  moderation: {
    muteroleId: String,
    antiPoll: { enabled: { type: Boolean, default: true } },
    antispam: {
      enabled: { type: Boolean, default: false },
      count: { type: Number, default: 5 },
      duration: { type: Number, default: 5000 },
    },
    badwords: { type: [String], default: [] },
  },

  antiraid: {
    antitoken: {
      enabled: { type: Boolean, default: false },
      lock: { type: Boolean, default: false },
      count: { type: Number, default: 5 },
      duration: { type: Number, default: 10000 },
    },
    antiupdate: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' } },
    antichannel: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' } },
    antirole: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' }, scope: { type: String, default: 'danger' } },
    antiwebhook: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' } },
    antiban: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' }, count: { type: Number, default: 3 }, duration: { type: Number, default: 10000 } },
    antieveryone: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' }, count: { type: Number, default: 2 }, duration: { type: Number, default: 10000 } },
    antideco: { enabled: { type: Boolean, default: false }, mode: { type: String, default: 'on' }, count: { type: Number, default: 3 }, duration: { type: Number, default: 10000 } },
    punish: { type: String, default: 'kick' },
    whitelist: { type: [String], default: [] },
    creationLimit: { type: Number, default: 0 },
  },

  tickets: {
    enabled: { type: Boolean, default: false },
    categoryId: String,
    logChannelId: String,
    supportRoleId: String,
    counter: { type: Number, default: 0 },
    panelMessageId: String,
    panelChannelId: String,
    maxOpenPerUser: { type: Number, default: 3 },
    modmailEnabled: { type: Boolean, default: false },
    modmailCategoryId: String,
    modmailLogChannelId: String,
    modmailCounter: { type: Number, default: 0 },
  },

  tempvoc: {
    enabled: { type: Boolean, default: false },
    hubChannelId: String,
    categoryId: String,
    defaultName: { type: String, default: '🔊 Salon de {user}' },
    defaultLimit: { type: Number, default: 0 },
  },

  captcha: {
    enabled: { type: Boolean, default: false },
    roleId: String,
    verifyChannelId: String,
    mode: { type: String, default: 'button' },
    kickAfter: { type: Number, default: 300000 },
  },

  fivem: {
    channelId: String,
    ip: String,
    port: String,
  },

  permissions: { type: Map, of: String, default: {} },
  customAliases: { type: Map, of: String, default: {} },
  whitelist: { type: [String], default: [] },
  customCommands: [{ name: String, response: String }],
}, { timestamps: true });

module.exports = mongoose.model('Guild', guildSchema);