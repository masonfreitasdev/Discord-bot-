# Shoreline District Core

A Discord.js v14 management bot and web dashboard for a professional Emergency Response: Liberty County (ER:LC) roleplay community.

## Features

### Community operations
- /department list|create|add|remove|roster|rank — department setup and roster management.
- /session start|end|status — roleplay session announcements and status.
- /rp announce — publish official community announcements.
- /rp report and /rp loa — submit private staff reports and leave requests.
- /rp userinfo — view member account and server information.
- /rp duty — maintain voluntary staff/event duty records.

### Moderation
- /moderation warn|timeout|kick|ban|history — permission-checked moderation with persistent action history.
- Actions require the corresponding Discord permission and respect bot role hierarchy.

### Tickets
- /ticket panel — publish the support panel.
- Categories: General Support, Staff Report, Department Application, Leave of Absence, Leadership.
- Private ticket channels, staff/support role access, support-role notification, claim/close controls, participant management and text transcripts.
- /ticket claim|close|add|remove — manage tickets.

### Dashboard
- Discord OAuth sign-in and administrator allowlist.
- Live bot/server overview, ticket list, moderation history and announcement publishing.
- Dark responsive Shoreline District control-center interface.

## Setup

Requirements: Node.js 20+ and a Discord application.
1. Install dependencies with npm install.
2. Copy .env.example to .env.
3. Configure the environment variables below.
4. Register slash commands with npm run register.
5. Start the bot with npm start.

## Environment variables

Required: DISCORD_TOKEN and CLIENT_ID.
GUILD_ID is optional and allows fast guild-specific command registration during testing.

Tickets: TICKET_CATEGORY_ID, TICKET_STAFF_ROLE_ID, TICKET_SUPPORT_ROLE_ID, TICKET_LOG_CHANNEL_ID.

Dashboard: DISCORD_CLIENT_SECRET, DASHBOARD_SESSION_SECRET, DASHBOARD_REDIRECT_URI, DASHBOARD_ADMIN_IDS, and optionally DASHBOARD_PORT.
Add the exact callback URL https://YOUR-DOMAIN/auth/callback to the Discord application's OAuth2 Redirects. Keep the client secret, bot token and session secret private. Never commit .env.

## Bot permissions

Recommended permissions: View Channels, Send Messages, Embed Links, Read Message History, Manage Channels, Attach Files, Moderate Members, Kick Members, Ban Members, and Manage Roles only if needed for department role workflows.

## Data and deployment

The bot stores records in data.json in the project root. Use a host with persistent storage and back up this file. GitHub stores source code but does not keep a bot process online. Deploy to a Node.js host that supports an always-running process and persistent disk.

The dashboard is served by the bot process. Use HTTPS in production because the dashboard session cookie is Secure. Configure the OAuth redirect URI to match the public HTTPS URL.

## ER:LC roleplay standards

Shoreline District is a fictional ER:LC roleplay community. Department names and ranks are server-defined roleplay structures. Follow Roblox, ER:LC and Discord rules, respect other players, and keep all activity within the game and community.