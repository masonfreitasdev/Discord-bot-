# South Florida Roleplay Discord Bot 🚔

A Discord.js v14 bot with department operations, moderation, tickets, applications, and management slash commands for tickets, moderation, applications, department ranks, and polished South Florida RP embeds.

## Requirements
- Node.js 20+
- A Discord application and bot created in the Discord Developer Portal
- Bot invited with **Manage Channels, View Channels, Send Messages, Read Message History, Attach Files, Manage Messages, Kick Members, Ban Members, Moderate Members, Manage Roles** as needed
- Server Administrator or equivalent permissions for initial setup

## Run locally
1. Download or clone this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID` in `.env`. Keep your token private and never commit `.env`.
5. Register commands: `npm run register`.
6. Start the bot: `npm start`.

Using `GUILD_ID` registers commands instantly in one test server. Remove it to register globally (global command propagation may take longer).

## Slash commands
| Command | Purpose |
|---|---|
| `/onduty` | Clock in for department duty |
| `/offduty` | Clock out and record session length |
| `/status` | View department members currently on duty |
| `/roster` | View recorded department ranks |
| `/myrank` | Check your recorded department rank |
| `/divisions` | View Patrol, CID, K9, and SWAT |
| `/rules` | Display the 15 department rules |
| `/report` | Submit a private department report |
| `/complaint` | Submit a confidential department complaint |
| `/loa` | Request a leave of absence |
| `/training` | View department training information |
| `/ticket` | Publish dropdown ticket panel with General Support, Application Help, Basic Questions, and staff-only escalation categories |
| `/ticket-close` | Close ticket and send a text transcript to the configured log channel |
| `/ticket-add` | Add a member to the current ticket |
| `/ticket-remove` | Remove a member from the current ticket |
| `/ticket-claim` | Claim an open ticket |
| `/ban` | Ban a member |
| `/kick` | Kick a member |
| `/timeout` | Timeout a member for up to 28 days |
| `/warn` | Record a warning |
| `/warnings` | View recorded warnings |
| `/clear` | Delete up to 100 recent messages |
| `/lock` | Lock current channel for @everyone |
| `/unlock` | Unlock current channel |
| `/modlogs` | View recent staff/moderation logs |
| `/application-panel` | Publish application dropdown: Police Officer, SWAT, Dispatch, Staff Team |
| `/application-review` | View an application by ID |
| `/application-accept` | Accept application and optionally grant configured department role |
| `/application-deny` | Deny application with feedback |
| `/promote` | Record a member's new department rank |
| `/demote` | Record a member's new rank and reason |
| `/setup` | Configure log, review, staff, and department role IDs |
| `/mpd-preset` | Preview or install the MPD role colors, department categories, channels, and access preset |
| `/embed` | Send a custom embed |
| `/announce` | Publish announcement in a chosen channel |
| `/userinfo` | View member ID, join dates, rank, and warning count |
| `/help` | Show the command guide |

## Configuration
Use `/setup` as a server administrator to choose:
- Staff role: staff ticket access and application/rank administration
- Moderation log channel: staff actions and ticket transcripts
- Application review channel: new application submissions
- Department role: optional role automatically granted on application acceptance

The bot also honors server-native moderation permissions for moderation commands. Configure Discord role hierarchy carefully.

## Data and privacy
Bot records are saved in `data.json` on the host: ticket status, application answers and decisions, warnings, ranks, and moderation logs. Back up this file securely. Keep application answers and transcripts out of public channels. This starter version stores locally; use persistent disk storage on your hosting provider.

## AI ticket responder
The AI responder is restricted in code to **General Support**, **Application Help**, and **Basic Questions**. It does not answer in reports, complaints, department inquiries, or ban appeals. Staff claiming a ticket or posting in it pauses AI replies. The AI cannot make moderation, application, appeal, or disciplinary decisions.

To enable it, add `OPENAI_API_KEY` to the hosting provider's environment variables. `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`. Without an API key, tickets continue to work normally and the AI remains inactive. AI replies are limited per ticket and recorded in `data.json`.

## Deployment
GitHub stores and versions the code; it does not keep a Discord bot running by itself. Deploy to a Node.js host that supports persistent storage and an always-on process, add environment variables in the host dashboard, then run `npm run register` once and `npm start`. Free-tier limits and sleep policies can change, so verify current host terms before choosing one.

## Safety notes
- Never share the bot token or commit a real `.env` file.
- Test moderation and role actions in a private test server first.
- The bot records rank labels; it does not automatically alter rank roles except for the optional department role granted on application acceptance.
- Ticket transcript capture currently includes up to the latest 100 messages.
