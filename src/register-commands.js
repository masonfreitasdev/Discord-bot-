require("dotenv").config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

const commands = [
  new SlashCommandBuilder().setName("onduty").setDescription("Clock in for department duty."),
  new SlashCommandBuilder().setName("offduty").setDescription("Clock out and record your duty session."),
  new SlashCommandBuilder().setName("status").setDescription("View department members currently on duty."),
  new SlashCommandBuilder().setName("roster").setDescription("View the recorded department roster."),
  new SlashCommandBuilder().setName("myrank").setDescription("Check your recorded department rank."),
  new SlashCommandBuilder().setName("divisions").setDescription("View department divisions and responsibilities."),
  new SlashCommandBuilder().setName("rules").setDescription("Display the 15 department rules."),
  new SlashCommandBuilder().setName("report").setDescription("Submit a private department report.").addStringOption(o=>o.setName("details").setDescription("Describe the roleplay incident or concern").setRequired(true).setMaxLength(1500)),
  new SlashCommandBuilder().setName("complaint").setDescription("Submit a confidential department complaint.").addStringOption(o=>o.setName("details").setDescription("Describe your complaint").setRequired(true).setMaxLength(1500)).addUserOption(o=>o.setName("member").setDescription("Member the complaint concerns")),
  new SlashCommandBuilder().setName("loa").setDescription("Request a leave of absence.").addStringOption(o=>o.setName("dates").setDescription("Dates or expected absence period").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("reason").setDescription("Reason for the absence").setRequired(true).setMaxLength(500)),
  new SlashCommandBuilder().setName("training").setDescription("View department training information."),
  new SlashCommandBuilder().setName("ticket").setDescription("Post the interactive South Florida RP ticket panel."),
  new SlashCommandBuilder().setName("ticket-close").setDescription("Close this ticket and save a transcript."),
  new SlashCommandBuilder().setName("ticket-add").setDescription("Add a member to this ticket.").addUserOption(o=>o.setName("user").setDescription("Member to add").setRequired(true)),
  new SlashCommandBuilder().setName("ticket-remove").setDescription("Remove a member from this ticket.").addUserOption(o=>o.setName("user").setDescription("Member to remove").setRequired(true)),
  new SlashCommandBuilder().setName("ticket-claim").setDescription("Claim this ticket as staff."),
  new SlashCommandBuilder().setName("ban").setDescription("Ban a member from the server.").addUserOption(o=>o.setName("user").setDescription("Member to ban").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
  new SlashCommandBuilder().setName("kick").setDescription("Kick a member from the server.").addUserOption(o=>o.setName("user").setDescription("Member to kick").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
  new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member for up to 28 days.").addUserOption(o=>o.setName("user").setDescription("Member to timeout").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Duration in minutes (1-40320)").setRequired(true).setMinValue(1).setMaxValue(40320)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
  new SlashCommandBuilder().setName("warn").setDescription("Issue a staff warning.").addUserOption(o=>o.setName("user").setDescription("Member to warn").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)),
  new SlashCommandBuilder().setName("warnings").setDescription("View a member's recorded warnings.").addUserOption(o=>o.setName("user").setDescription("Member to check").setRequired(true)),
  new SlashCommandBuilder().setName("clear").setDescription("Bulk-delete recent messages (up to 100).").addIntegerOption(o=>o.setName("amount").setDescription("Number of messages").setRequired(true).setMinValue(1).setMaxValue(100)),
  new SlashCommandBuilder().setName("lock").setDescription("Lock this channel for @everyone."),
  new SlashCommandBuilder().setName("unlock").setDescription("Unlock this channel for @everyone."),
  new SlashCommandBuilder().setName("modlogs").setDescription("View recent moderation records.").addUserOption(o=>o.setName("user").setDescription("Optional member to filter")),
  new SlashCommandBuilder().setName("application-panel").setDescription("Post the department application panel."),
  new SlashCommandBuilder().setName("application-review").setDescription("View pending application details.").addStringOption(o=>o.setName("id").setDescription("Application ID").setRequired(true)),
  new SlashCommandBuilder().setName("application-accept").setDescription("Accept an application and record the decision.").addStringOption(o=>o.setName("id").setDescription("Application ID").setRequired(true)).addStringOption(o=>o.setName("notes").setDescription("Optional staff notes")),
  new SlashCommandBuilder().setName("application-deny").setDescription("Deny an application and record the decision.").addStringOption(o=>o.setName("id").setDescription("Application ID").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason or feedback").setRequired(true).setMaxLength(500)),
  new SlashCommandBuilder().setName("promote").setDescription("Promote a member, assign their role, and announce it.").addUserOption(o=>o.setName("user").setDescription("Member to promote").setRequired(true)).addRoleOption(o=>o.setName("role").setDescription("Discord department role to assign").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason for the promotion").setRequired(true).setMaxLength(500)),
  new SlashCommandBuilder().setName("demote").setDescription("Record a department demotion.").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("rank").setDescription("New rank or position").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)),
  new SlashCommandBuilder().setName("setup").setDescription("Configure bot channels and staff roles.").addChannelOption(o=>o.setName("log-channel").setDescription("Moderation and staff log channel")).addChannelOption(o=>o.setName("application-channel").setDescription("Application review channel")).addRoleOption(o=>o.setName("staff-role").setDescription("Role authorized for ticket/application staff actions")).addRoleOption(o=>o.setName("department-role").setDescription("Role to grant on application acceptance")),
  new SlashCommandBuilder().setName("embed").setDescription("Send a custom professional embed.").addStringOption(o=>o.setName("title").setDescription("Embed title").setRequired(true).setMaxLength(256)).addStringOption(o=>o.setName("message").setDescription("Embed text").setRequired(true).setMaxLength(4000)).addStringOption(o=>o.setName("color").setDescription("Hex color, e.g. 0B1F3A").setMaxLength(6)),
  new SlashCommandBuilder().setName("announce").setDescription("Publish an official server announcement.").addStringOption(o=>o.setName("title").setDescription("Announcement title").setRequired(true).setMaxLength(256)).addStringOption(o=>o.setName("message").setDescription("Announcement text").setRequired(true).setMaxLength(4000)).addChannelOption(o=>o.setName("channel").setDescription("Target channel; defaults to this channel")),
  new SlashCommandBuilder().setName("userinfo").setDescription("View useful member and server information.").addUserOption(o=>o.setName("user").setDescription("Member to inspect")),
  new SlashCommandBuilder().setName("gang").setDescription("Shoreline Mafia roleplay management and information.").addSubcommand(s=>s.setName("info").setDescription("View crew profile and fictional RP territory.")).addSubcommand(s=>s.setName("roster").setDescription("View the RP crew roster.")).addSubcommand(s=>s.setName("ranks").setDescription("View the crew RP rank ladder.")).addSubcommand(s=>s.setName("rules").setDescription("View Shoreline Mafia RP rules.")).addSubcommand(s=>s.setName("recruit").setDescription("Record an RP recruit.").addUserOption(o=>o.setName("member").setDescription("Member joining the RP crew").setRequired(true))).addSubcommand(s=>s.setName("rank").setDescription("Set a member RP rank (staff only).").addUserOption(o=>o.setName("member").setDescription("Crew member").setRequired(true)).addStringOption(o=>o.setName("rank").setDescription("New RP rank").setRequired(true).addChoices({name:"Boss",value:"Boss"},{name:"OG",value:"OG"},{name:"Shot Caller",value:"Shot Caller"},{name:"Member",value:"Member"},{name:"Prospect",value:"Prospect"}))).addSubcommand(s=>s.setName("territory").setDescription("View or set fictional ER:LC RP turf.").addStringOption(o=>o.setName("location").setDescription("RP location; leave blank to view").setMaxLength(100))).addSubcommand(s=>s.setName("activity").setDescription("Log a non-violent crew RP event.").addStringOption(o=>o.setName("details").setDescription("Meetup, car show, or story event").setRequired(true).setMaxLength(500))),\n  new SlashCommandBuilder().setName("help").setDescription("Show the available bot commands and their purpose.")
].map(c=>c.toJSON());

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
  console.error("Set DISCORD_TOKEN and CLIENT_ID in your .env file first.");
  process.exit(1);
}
const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);
(async () => {
  try {
    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);
    await rest.put(route, { body: commands });
    console.log(`Registered exactly ${commands.length} slash commands.`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
})();