# Shoreline District Discord Bot 🚔

A professional Discord.js v14 bot designed for **Shoreline District**, an Emergency Response: Liberty County (ERLC) roleplay community. Includes department operations, staff management, moderation, ticketing, applications, rank management, and professionally formatted Discord embeds.

## Requirements

- Node.js 20+
- A Discord application and bot created in the Discord Developer Portal
- Bot permissions:
  - Manage Channels
  - View Channels
  - Send Messages
  - Read Message History
  - Attach Files
  - Manage Messages
  - Kick Members
  - Ban Members
  - Moderate Members
  - Manage Roles
- Server Administrator or equivalent permissions for initial setup.

## Run Locally

1. Download or clone the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Configure `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID`.
5. Register slash commands using `npm run register`.
6. Start the bot using `npm start`.

Using `GUILD_ID` registers commands instantly in one test server. Remove it to register globally.

## Slash Commands

### Department Operations
| Command | Purpose |
|---|---|
| `/onduty` | Clock in for department duty. |
| `/offduty` | Clock out and record session duration. |
| `/status` | View department members currently on duty. |
| `/roster` | View department personnel and recorded ranks. |
| `/myrank` | Check your current department rank. |
| `/divisions` | View available department divisions. |
| `/rules` | Display Shoreline District department regulations. |
| `/report` | Submit a private departmental report. |
| `/complaint` | Submit a confidential complaint. |
| `/loa` | Request a leave of absence. |
| `/training` | View department training information. |

### Tickets and Support
| Command | Purpose |
|---|---|
| `/ticket` | Publish the Shoreline District support ticket panel. |
| `/ticket-close` | Close a ticket and generate a transcript. |
| `/ticket-add` | Add a member to a ticket. |
| `/ticket-remove` | Remove a member from a ticket. |
| `/ticket-claim` | Claim an open support ticket. |

Ticket categories:
- General Support
- Department Applications
- Staff Applications
- Player Reports
- Basic Questions
- Staff Escalation

### Moderation
| Command | Purpose |
|---|---|
| `/ban` | Ban a member. |
| `/kick` | Kick a member. |
| `/timeout` | Timeout a member for up to 28 days. |
| `/warn` | Issue and record a warning. |
| `/warnings` | View recorded warnings. |
| `/clear` | Delete up to 100 recent messages. |
| `/lock` | Lock the current channel. |
| `/unlock` | Unlock the current channel. |
| `/modlogs` | View recent moderation activity. |

### Applications and Recruitment
| Command | Purpose |
|---|---|
| `/application-panel` | Publish the Shoreline District application panel. |
| `/application-review` | Review an application by ID. |
| `/application-accept` | Accept an application and optionally grant its configured role. |
| `/application-deny` | Deny an application with feedback. |

Available application categories:
- Law Enforcement
- Fire & Rescue
- Communications / Dispatch
- Department Leadership
- Community Staff

### Management and Administration
| Command | Purpose |
|---|---|
| `/promote` | Record a member's new department rank. |
| `/demote` | Record a member's new rank and reason. |
| `/setup` | Configure server channels, staff roles, and department roles. |
| `/embed` | Create and send custom embeds. |
| `/announce` | Publish an announcement in a selected channel. |
| `/userinfo` | View member information, join dates, rank, and warnings. |
| `/help` | Display the complete command guide. |

## Configuration

Use `/setup` as a server administrator to configure:

- **Staff Role:** Controls access to staff ticket management, application reviews, and rank administration.
- **Moderation Log Channel:** Stores moderation records and ticket transcripts.
- **Application Review Channel:** Receives new application submissions.
- **Department Roles:** Configures roles for the server's departments.
- **Department Leadership Roles:** Controls department-specific management access.

Configure Discord role hierarchy carefully to ensure the bot can perform authorized actions.

## Data and Privacy

Bot records are stored in `data.json` on the host.

Stored information includes:
- Ticket records and statuses.
- Application submissions and decisions.
- Department ranks.
- Warning records.
- Moderation logs.
- Duty sessions.

Back up this file securely. Keep application answers, reports, complaints, and transcripts restricted to authorized personnel.

Use persistent disk storage when deploying the bot.

## Deployment

GitHub stores and versions the bot's source code but does not independently keep a Discord bot running.

Deploy Shoreline District Bot to a compatible Node.js hosting provider that supports persistent storage and an always-on process.

Configure the following environment variables through the hosting dashboard:

- `DISCORD_TOKEN`
- `CLIENT_ID`
- `GUILD_ID` (optional)

Run `npm run register` once to register commands, followed by `npm start` to launch the bot.

Verify hosting limits, uptime policies, and persistent storage availability before deployment.

## Safety and Security

- Never share the Discord bot token.
- Never commit a real `.env` file.
- Test moderation and role-management commands in a private test server.
- Ensure only authorized staff can access sensitive commands.
- Keep department applications and confidential reports private.
- Configure role hierarchy and permissions correctly.
- Maintain secure backups of `data.json`.

## Shoreline District Branding

All bot messages, embeds, ticket panels, application panels, moderation logs, and command responses should consistently use **Shoreline District** branding.

The bot should use a professional law-enforcement and emergency-services roleplay aesthetic appropriate for an ERLC community.

**Project:** Shoreline District  
**Platform:** Discord  
**Framework:** Discord.js v14  
**Runtime:** Node.js 20+  
**Purpose:** Community operations, department management, moderation, recruitment, and support.
