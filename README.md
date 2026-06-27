# ⚔️ OVERPOWER Bot — Discord Bot Clash of Clans

Bot Discord complet pour le serveur **OVERPOWER**, développé avec **Discord.js v14**.

---

## 📦 Fonctionnalités

| Catégorie | Commandes |
|-----------|-----------|
| ⚔️ Clash of Clans | `/profil`, `/clan`, `/war`, `/capital`, `/roster`, `/cwl` |
| 🎵 Musique (SoundCloud) | `/play`, `/skip`, `/stop`, `/pause`, `/volume`, `/queue`, `/nowplaying`, `/loop` |
| 🛡️ Modération | `/warn`, `/mute`, `/kick`, `/ban`, `/unban`, `/infractions`, `/clear` |
| 🎫 Tickets | `/ticket-panel` + système complet avec boutons |
| ℹ️ Aide | `/aide` avec menu interactif |

---

## 🚀 Installation

### Prérequis
- **Node.js 18+**
- **MongoDB** (Atlas gratuit ou local)
- **Token Discord** — [discord.com/developers](https://discord.com/developers)
- **Token Clash of Clans** — [developer.clashofclans.com](https://developer.clashofclans.com)

### Étapes

```bash
# 1. Clone / extraire le projet
cd overpower-bot

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Édite .env avec tes tokens et IDs

# 4. Lancer le bot
npm start

# Développement avec rechargement auto
npm run dev
```

---

## ⚙️ Configuration `.env`

```env
# Discord
DISCORD_TOKEN=         # Token du bot
CLIENT_ID=             # Application ID du bot
GUILD_ID=              # ID de ton serveur Discord

# Clash of Clans
COC_TOKEN=             # Token API CoC

# MongoDB
MONGO_URI=             # URI MongoDB Atlas

# Channels (IDs Discord)
TICKET_CATEGORY_ID=    # Catégorie où créer les tickets
TICKET_LOG_CHANNEL_ID= # Salon pour les logs tickets
MOD_LOG_CHANNEL_ID=    # Salon pour les logs modération

# Rôles (IDs Discord)
MOD_ROLE_ID=           # Rôle Modérateur
ADMIN_ROLE_ID=         # Rôle Administrateur
MEMBER_ROLE_ID=        # Rôle Membre
```

### 🔑 Comment obtenir le token CoC

1. Va sur [developer.clashofclans.com](https://developer.clashofclans.com)
2. Crée une clé API
3. Dans "Allowed IP addresses", mets l'IP de ton serveur (ou `0.0.0.0/0` pour dev)
4. Copie le token dans `.env`

---

## 🎫 Système de Tickets

1. Place le bot dans la catégorie de tickets
2. Utilise `/ticket-panel` dans le salon souhaité
3. Le panel apparaît avec un bouton "Ouvrir un ticket"
4. L'utilisateur choisit le type → salon créé automatiquement
5. Les mods peuvent "Prendre en charge" et "Fermer"

**Types disponibles :**
- 🎧 Support
- ⚔️ Recrutement
- ⚠️ Litige  
- 🤝 Partenariat
- ❓ Autre

---

## 🎵 Musique SoundCloud

Le bot utilise **DisTube** avec le plugin SoundCloud.

```
/play <nom ou URL SoundCloud>   → Lance la musique
/skip                           → Passe au suivant
/stop                           → Arrête tout
/pause                          → Pause/Reprend
/volume <1-100>                 → Change le volume
/queue                          → File d'attente
/nowplaying                     → Titre en cours
/loop <off|titre|file>          → Répétition
```

---

## ⚔️ Commandes CoC

```
/profil #TAG     → Profil complet du joueur (héros, ligue, stats...)
/clan #TAG       → Infos du clan (membres, chef, war stats...)
/war #TAG        → Guerre en cours (score, temps restant...)
/capital #TAG    → Capital + Raid Weekend (top pillards...)
/roster #TAG     → Liste triable des membres
/cwl #TAG        → Groupe CWL actif
```

---

## 🛡️ Modération

```
/warn @membre [raison]           → Avertissement (DM envoyé)
/mute @membre <durée> [raison]   → Timeout (ex: 10m, 1h, 7d)
/kick @membre [raison]           → Expulsion
/ban @membre [raison]            → Bannissement
/unban <user-id> [raison]        → Déban
/infractions @membre             → Historique des sanctions
/clear <nombre> [@membre]        → Suppression en masse
```

Toutes les sanctions sont loguées dans `MOD_LOG_CHANNEL_ID` et sauvegardées en base.

---

## 📂 Structure du projet

```
overpower-bot/
├── src/
│   ├── index.js                    ← Point d'entrée
│   ├── commands/
│   │   ├── admin/         aide.js
│   │   ├── clash/         profil, clan, war, capital, roster, cwl
│   │   ├── moderation/    warn, mute, kick, ban, unban, infractions, clear
│   │   ├── music/         play, skip, stop, pause, volume, queue, nowplaying, loop
│   │   └── tickets/       ticket-panel, ticketManager
│   ├── events/
│   │   ├── ready.js
│   │   └── interactionCreate.js
│   ├── handlers/
│   │   ├── commandHandler.js
│   │   ├── eventHandler.js
│   │   └── musicHandler.js
│   └── utils/
│       ├── coc.js                  ← Wrapper API CoC
│       ├── embeds.js               ← Utilitaires embeds
│       └── models/
│           ├── Ticket.js           ← Schéma MongoDB tickets
│           └── Infraction.js       ← Schéma MongoDB sanctions
├── .env.example
├── package.json
└── README.md
```

---

## 🔧 Ajouter le bot sur ton serveur

1. Va sur [discord.com/developers](https://discord.com/developers) → ton application
2. OAuth2 → URL Generator
3. Scopes : `bot`, `applications.commands`
4. Permissions : `Administrator` (recommandé) ou permissions précises
5. Copie et ouvre l'URL générée

---

## 💡 Extensions possibles

- 📊 **Dashboard web** (Next.js) pour gérer les clans
- 🔔 **Notifications guerres** automatiques (cron job)
- 🏆 **Classements** membres les plus actifs
- 📈 **Stats personnelles** linkées Discord ↔ CoC tag
- 🤖 **Recrutement auto** via API CoC
