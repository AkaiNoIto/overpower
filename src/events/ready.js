const { ActivityType } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`\n⚔️  Bot connecté en tant que ${client.user.tag}`);
    console.log(`📡 Serveurs : ${client.guilds.cache.size}`);

    const activities = [
      { name: 'Clash of Clans ⚔️', type: ActivityType.Playing },
      { name: 'OVERPOWER | /aide', type: ActivityType.Watching },
      { name: 'les guerres de clan 🏆', type: ActivityType.Watching },
    ];

    let i = 0;
    client.user.setActivity(activities[0].name, { type: activities[0].type });

    setInterval(() => {
      i = (i + 1) % activities.length;
      client.user.setActivity(activities[i].name, { type: activities[i].type });
    }, 15000);
  },
};
