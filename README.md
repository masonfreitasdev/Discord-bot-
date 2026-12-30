# Shoreline Mafia ER:LC Roleplay Bot

A Discord.js v14 bot for a fictional Shoreline Mafia crew in Emergency Response: Liberty County roleplay. All gang references, ranks, territory, and activity are fictional and intended for in-game character stories only.

## Commands

### Crew management
- `/gang info` — Crew profile and fictional home turf.
- `/gang roster` — View the saved RP roster.
- `/gang ranks` — Show the RP rank ladder.
- `/gang rules` — Respectful, fictional ER:LC RP guidelines.
- `/gang recruit member:@user` — Add a member as Prospect (Manage Roles required).
- `/gang rank member:@user rank:Member` — Update a roster rank (Manage Roles required).
- `/gang territory` — View fictional turf.
- `/gang territory location:Chinatown, River City` — Set fictional RP turf (Manage Server required).
- `/gang activity details:Car meet at the boardwalk` — Log a non-violent story event.

### Ticket system
- `/ticket panel` — Post the Shoreline Mafia Support Center panel (Manage Channels required).
- Five categories: General Support, Staff Report, Crew Application, Leave of Absence, Leadership Ticket.
- Dropdown opens a modal for the request summary, then creates a private ticket channel.
- `/ticket claim` or the Claim button — assign a ticket to authorized staff.
- `/ticket close` or the Close button — export the latest 100 messages as a text transcript to the configured log channel, then rename the channel and block the opener from sending.
- `/ticket add member:@user` and `/ticket remove member:@user` — manage participants.
- Optional environment settings: `TICKET_STAFF_ROLE_ID`, `TICKET_CATEGORY_ID`, `TICKET_LOG_CHANNEL_ID`.
- Requires Manage Channels and permissions to view/send messages, read history, and attach transcript files. Ticket records persist in `data.json`.

### Server utilities
- `/help commands` — Command overview.
- `/help rules` — RP conduct rules.
- `/help training` — Basic RP scene guidance.
- `/help divisions` — Optional fictional RP roles.
- `/help duty` — Duty log usage.
- `/help reports` — Private staff-report guidance.
- `/rp announce title:... message:...` — Post an official embed (Manage Server required).
- `/rp report details:...` — Send a private report to the server's `#staff-reports` channel.
- `/rp loa dates:... reason:...` — Send a leave request to `#staff-reports`.
- `/rp userinfo member:@user` — View a member's account and server info.
- `/rp duty action:start` — Start a duty session.
- `/rp duty action:end` — End your duty session.
- `/rp duty action:list` — View active duty sessions.
- `/embed title:... message:... color:...` — Post a custom embed (Manage Messages required).

The bot only registers slash commands implemented in its loaded command modules. Older department-specific commands that did not have runtime handlers have been removed from registration instead of being left broken.

## Requirements
- Node.js 20+
- Discord application and bot created in the Discord Developer Portal
- Bot permissions: View Channels, Send Messages, Embed Links; Manage Messages or Manage Server only for the relevant admin commands

## Run locally
1. Clone or download this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID`. Never commit or share the token.
5. Register commands with `npm run register`.
6. Start the bot with `npm start`.

Set `GUILD_ID` to register commands in a test server quickly. Remove it for global registration, which may take longer to appear.

## Deployment
GitHub stores and versions the source but does not keep a Discord bot online. Deploy it to a Node.js host that supports an always-running process and persistent storage. Add environment variables in the host dashboard, run command registration once, then start the bot.

The JSON database is stored as `data.json` beside the project root. Use a host with persistent disk or the data may reset when the service restarts.

## Privacy and roleplay safety
Keep all gang content fictional and within ER:LC. Respect game and Discord rules, other players, and server staff. The bot does not support real-world threats or criminal planning. Keep the Discord token private and back up `data.json` securely.
