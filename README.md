# Shoreline District Discord Bot 🚔

A Discord.js v14 bot for **Shoreline District**, an Emergency Response: Liberty County (ERLC) roleplay community. The project is intended to support department operations, moderation, tickets, applications, rank management, and professional server embeds.

## Requirements

- Node.js 20+
- A Discord application and bot created in the Discord Developer Portal
- Bot permissions as needed: Manage Channels, View Channels, Send Messages, Read Message History, Attach Files, Manage Messages, Kick Members, Ban Members, Moderate Members, and Manage Roles
- Server Administrator or equivalent permissions for initial setup

Grant only the permissions the bot's enabled features require. Configure Discord role hierarchy carefully.

## Run locally

1. Download or clone this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID` in `.env`.
5. Register slash commands with `npm run register`.
6. Start the bot with `npm start`.

Never commit or share `.env` or your bot token. Setting `GUILD_ID` registers commands in one test server for faster testing. Remove it for global registration; global command propagation may take longer.

## Slash commands

The following is the planned Shoreline District command set. Only commands implemented and loaded by the current bot build will be registered and available in Discord.

### Department operations

| Command | Purpose |
| --- | --- |
| `/onduty` | Clock in for department duty. |
| `/offduty` | Clock out and record session duration. |
| `/status` | View department members currently on duty. |
| `/roster` | View recorded department ranks and personnel. |
| `/myrank` | Check your recorded department rank. |
| `/divisions` | View available department divisions, such as Patrol, CID, K9, and SWAT where configured. |
| `/rules` | Display department rules and expectations. |
| `/report` | Submit a private department report. |
| `/complaint` | Submit a confidential department complaint. |
| `/loa` | Request a leave of absence. |
| `/training` | View department training information. |

### Tickets and support

| Command | Purpose |
| --- | --- |
| `/ticket` | Publish the Shoreline District support ticket panel. |
| `/ticket-close` | Close a ticket and send a transcript to the configured log channel. |
| `/ticket-add` | Add a member to the current ticket. |
| `/ticket-remove` | Remove a member from the current ticket. |
| `/ticket-claim` | Claim an open ticket. |

Suggested ticket categories include General Support, Department Applications, Staff Applications, Player Reports, Basic Questions, and Staff Escalation.

### Moderation

| Command | Purpose |
| --- | --- |
| `/ban` | Ban a member. |
| `/kick` | Kick a member. |
| `/timeout` | Timeout a member for up to 28 days. |
| `/warn` | Record a warning. |
| `/warnings` | View recorded warnings. |
| `/clear` | Delete up to 100 recent messages. |
| `/lock` | Lock the current channel for @everyone. |
| `/unlock` | Unlock the current channel. |
| `/modlogs` | View recent moderation activity. |

### Applications and recruitment

| Command | Purpose |
| --- | --- |
| `/application-panel` | Publish the Shoreline District application panel. |
| `/application-review` | View an application by ID. |
| `/application-accept` | Accept an application and optionally grant its configured role. |
| `/application-deny` | Deny an application with feedback. |

Application categories may include Law Enforcement, Fire & Rescue, Communications / Dispatch, Department Leadership, and Community Staff, depending on server configuration.

### Management and administration

| Command | Purpose |
| --- | --- |
| `/promote` | Record a member's new department rank. |
| `/demote` | Record a member's new rank and reason. |
| `/setup` | Configure log, review, staff, and department role IDs. |
| `/embed` | Send a custom embed. |
| `/announce` | Publish an announcement in a chosen channel. |
| `/userinfo` | View member information, join dates, rank, and warning count. |
| `/help` | Display the command guide. |

## Configuration

Use the setup command, where implemented, as a server administrator to configure:

- **Staff role:** Controls access to staff ticket management, application reviews, and administrative features.
- **Moderation log channel:** Receives staff actions and ticket transcripts.
- **Application review channel:** Receives new application submissions.
- **Department roles:** Roles associated with each department.
- **Department leadership roles:** Permissions for authorized department supervisors and command staff.

The bot should enforce both its own staff checks and Discord's native moderation permissions. Configure role hierarchy so the bot cannot manage roles or members above its own authority.

## Data and privacy

The local JSON database (such as `data.json`, if used by the current build) may store ticket records, application answers and decisions, warnings, department ranks, duty sessions, and moderation logs.

- Back up persistent data securely.
- Restrict application answers, reports, complaints, and ticket transcripts to authorized staff.
- Use persistent disk storage on the hosting provider.
- Do not store passwords, bot tokens, or unnecessary sensitive information in application records.

Ticket transcript capture may be limited to the latest 100 messages, depending on the active ticket implementation.

## Deployment

GitHub stores and versions the source code; it does not keep a Discord bot running by itself.

Deploy the bot to a Node.js host that supports an always-running process and persistent storage. Add the required environment variables in the host dashboard, run `npm run register` once, and then start the bot with `npm start`.

Free-tier limits, sleep policies, and persistent-storage availability can change. Check the hosting provider's current terms before deploying.

## Security and roleplay standards

- Keep the Discord bot token private and never commit a real `.env` file.
- Test moderation and role-management features in a private test server first.
- Give commands and staff panels access controls appropriate to their purpose.
- Keep department applications, reports, complaints, and transcripts confidential.
- Follow Discord rules and ERLC community standards.
- Use department terminology and professional emergency-services roleplay language throughout the bot.

## Project information

- **Project:** Shoreline District
- **Platform:** Discord
- **Game community:** Emergency Response: Liberty County (ERLC)
- **Framework:** Discord.js v14
- **Runtime:** Node.js 20+
- **Purpose:** Department operations, community support, moderation, applications, and server management
