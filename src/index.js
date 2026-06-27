require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const mongoose = require('mongoose');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const { loadMusicEvents } = require('./handlers/musicHandler');

// ─── Client ────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

// ─── Collections ───────────────────────────────────────────
client.commands = new Collection();
client.cooldowns = new Collection();

// ─── DisTube (Musique SoundCloud) ──────────────────────────
client.distube = new DisTube(client, {
  plugins: [new SoundCloudPlugin()],
  emitNewSongOnly: true,
  joinNewVoiceChannel: true,
});

// ─── MongoDB ───────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connecté'))
  .catch((err) => console.error('❌ MongoDB erreur:', err));

// ─── Handlers ──────────────────────────────────────────────
loadCommands(client);
loadEvents(client);
loadMusicEvents(client);

// ─── Login ─────────────────────────────────────────────────
client.login(process.env.DISCORD_TOKEN);
