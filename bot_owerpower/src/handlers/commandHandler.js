const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

async function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const categories = fs.readdirSync(commandsPath);
  const slashCommands = [];

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;
    const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith('.js'));

    for (const file of files) {
      const command = require(path.join(categoryPath, file));
      if (!command?.data || !command?.execute) continue;
      client.commands.set(command.data.name, command);
      slashCommands.push(command.data.toJSON());
      console.log(`  ✅ Commande chargée : /${command.data.name}`);
    }
  }

  // Enregistrement slash commands
  const rest = new REST().setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: slashCommands }
    );
    console.log(`\n🚀 ${slashCommands.length} commandes slash enregistrées\n`);
  } catch (err) {
    console.error('❌ Erreur enregistrement commandes:', err);
  }
}

module.exports = { loadCommands };
