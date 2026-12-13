require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { connectDB } = require('./database/connect');
const loadCommands = require('./handlers/commandHandler');
const loadEvents = require('./handlers/eventHandler');

if (!process.env.TOKEN) {
  console.error('❌ TOKEN manquant dans .env');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildBans,
  ],
  partials: [
    Partials.Channel, Partials.Message, Partials.GuildMember,
    Partials.User, Partials.Reaction,
  ],
});

client.commands = new Collection();
client.aliases = new Collection();
client.cooldowns = new Collection();
client.snipeCache = new Collection();
client.embedSessions = new Map();
client.helpCache = new Map();
client.spamCache = new Map();
client.config = require('../config.json');

(async () => {
  await connectDB();
  await loadCommands(client);
  await loadEvents(client);
  await client.login(process.env.TOKEN);
})();

process.on('unhandledRejection', (err) => console.error('[UNHANDLED]', err));
process.on('uncaughtException', (err) => console.error('[UNCAUGHT]', err));