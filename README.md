# Shoreline Mafia ER:LC Roleplay Bot

A Discord.js v14 bot themed for a fictional Shoreline Mafia crew in Emergency Response: Liberty County roleplay. It includes crew info, an RP roster and rank ladder, fictional turf settings, activity logs, moderation, tickets, applications, and server utilities.

## Crew RP commands
- `/gang info` — Crew profile, RP style, colors, and current fictional home turf.
- `/gang roster` — View the saved crew roster.
- `/gang ranks` — Show Boss, OG, Shot Caller, Member, and Prospect.
- `/gang rules` — Display rules for respectful, fictional ER:LC roleplay.
- `/gang recruit member:@user` — Record an RP recruit as Prospect (Manage Roles required).
- `/gang rank member:@user rank:Member` — Update a roster member's RP rank (Manage Roles required).
- `/gang territory` — View the current fictional home turf.
- `/gang territory location:Chinatown, River City` — Set the crew's fictional RP location (Manage Server required).
- `/gang activity details:Car meet at the boardwalk` — Record a non-violent roleplay event.

The roster, turf, and activity records are stored in `data.json` on the bot host. These are roleplay records only; the bot does not coordinate real-world activity.

## Existing server tools
The original moderation, tickets, applications, staff logs, rank management, and utility commands remain available. Configure permissions carefully and use server-native moderation controls.

## Requirements
- Node.js 20+
- Discord application and bot created in the Discord Developer Portal
- Bot permissions appropriate to the commands you enable

## Run locally
1. Clone or download this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID`. Never commit or share the token.
5. Register commands with `npm run register`.
6. Start the bot with `npm start`.

Set `GUILD_ID` to register commands instantly in a test server. Remove it for global registration, which may take longer to appear.

## Deployment
GitHub stores and versions the source but does not keep a Discord bot online. Deploy it to a Node.js host that supports an always-running process and persistent storage. Add environment variables in the host dashboard and run the register command once, then start the bot.

## Safety and privacy
Keep all gang content fictional and within ER:LC. Respect game and Discord rules, other players, and server staff. Never use RP commands for real-world threats or criminal planning. Keep the Discord token private, and back up `data.json` securely.
