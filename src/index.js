require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");
const {
  Client, GatewayIntentBits, Partials, Events, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder,
  TextInputStyle, ChannelType, PermissionFlagsBits
} = require("discord.js");

if (!process.env.DISCORD_TOKEN) {
  console.error("Missing DISCORD_TOKEN. Copy .env.example to .env and configure it.");
  process.exit(1);
}
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel]
});
const DATA_FILE = path.join(__dirname, "..", "data.json");
const BRAND = Number.parseInt(process.env.BRAND_COLOR || "0B1F3A", 16);
const BRAND_NAME = "South Florida Roleplay";
const { handleTicketAiMessage, isAiEnabledTicketType } = require("./ticket-ai");
require("./mpd-preset").registerMpdPreset(client);

function loadData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return { settings: {}, tickets: {}, applications: {}, warnings: {}, modlogs: [], ranks: {}, duty: {}, reports: [], complaints: [], loaRequests: [] }; }
}
let db = loadData();
db.duty ||= {}; db.reports ||= []; db.complaints ||= []; db.loaRequests ||= [];
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}
function settings(guildId) {
  db.settings[guildId] ||= {};
  return db.settings[guildId];
}
function embed(title, description, color = BRAND) {
  return new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setFooter({ text: BRAND_NAME }).setTimestamp();
}
function staffCheck(interaction) {
  const configured = settings(interaction.guildId).staffRole;
  return interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ||
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
    (configured && interaction.member?.roles?.cache?.has(configured));
}
function modCheck(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ||
    interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers) ||
    interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers) ||
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages);
}
async function deny(interaction, message = "You don't have permission to use this staff tool.") {
  return interaction.reply({ embeds: [embed("Access Denied", message, 0xC0392B)], ephemeral: true });
}
async function logAction(guild, action, target, reason, moderator) {
  const record = { id: Date.now().toString(36), guildId: guild.id, action, target: target?.id || target, targetTag: target?.tag || target?.user?.tag || "Unknown", reason: reason || "No reason provided", moderator: moderator.tag, at: new Date().toISOString() };
  db.modlogs.unshift(record);
  db.modlogs = db.modlogs.slice(0, 500);
  saveData();
  const channelId = settings(guild.id).logChannel || process.env.MOD_LOG_CHANNEL_ID;
  const channel = channelId && guild.channels.cache.get(channelId);
  if (channel?.isTextBased()) channel.send({ embeds: [embed("Staff / Moderation Log", `**Action:** ${action}\n**Target:** <@${record.target}> (${record.targetTag})\n**Staff:** <@${moderator.id}>\n**Reason:** ${record.reason}\n**Record:** ${record.id}`)] }).catch(()=>{});
}
function ticketTypeLabel(type) {
  return ({
    support: "General Support",
    member_report: "Member Report",
    staff_complaint: "Staff Complaint",
    department: "Department Inquiry",
    application: "Application Help",
    basic_questions: "Basic Questions",
    appeal: "Ban Appeal"
  })[type] || type;
}
function ticketModal(type) {
  const modal = new ModalBuilder()
    .setCustomId(`ticket_modal:${type}`)
    .setTitle(`New ${ticketTypeLabel(type)} Ticket`);
  const subject = new TextInputBuilder()
    .setCustomId("ticket_subject")
    .setLabel("What do you need help with?")
    .setPlaceholder("A short summary of your request")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);
  const details = new TextInputBuilder()
    .setCustomId("ticket_details")
    .setLabel("Explain the situation")
    .setPlaceholder("Include the details staff need to understand your request.")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1500);
  modal.addComponents(
    new ActionRowBuilder().addComponents(subject),
    new ActionRowBuilder().addComponents(details)
  );
  return modal;
}
async function createTicket(interaction, type, subject, details) {
  const existing = Object.values(db.tickets).find(t => t.guildId === interaction.guildId && t.userId === interaction.user.id && t.status === "open");
  if (existing) return interaction.reply({ content: `You already have an open ticket: <#${existing.channelId}>`, ephemeral: true });
  const staffRole = settings(interaction.guildId).staffRole;
  const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 14) || "member";
  db.ticketCounter = (db.ticketCounter || 0) + 1;
  const ticketNumber = String(db.ticketCounter).padStart(4, "0");
  const channel = await interaction.guild.channels.create({
    name: `ticket-${ticketNumber}-${type}`,
    type: ChannelType.GuildText,
    topic: `FPD Ticket #${ticketNumber} | Owner: ${interaction.user.id} | Category: ${ticketTypeLabel(type)} | ${safeName}`,
    permissionOverwrites: [
      { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
      ...(staffRole ? [{ id: staffRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }] : [])
    ]
  });
  db.tickets[channel.id] = {
    id: ticketNumber, guildId: interaction.guildId, channelId: channel.id,
    userId: interaction.user.id, type, subject, details, status: "open",
    claimedBy: null, createdAt: new Date().toISOString()
  };
  saveData();
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("ticket_claim_btn").setLabel("Claim Ticket").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId("ticket_close_btn").setLabel("Close Ticket").setStyle(ButtonStyle.Danger)
  );
  const ticketEmbed = embed(`FPD Support Ticket #${ticketNumber}`,
    `**Category:** ${ticketTypeLabel(type)}\n**Subject:** ${subject}\n**Ticket Owner:** <@${interaction.user.id}>\n**Status:** 🟢 Open\n\n**Request Details**\n${details}\n\nA staff member will respond here. Please keep all updates in this ticket.`);
  ticketEmbed.setFooter({ text: "FPD • Support Ticket System" });
  await channel.send({
    content: `<@${interaction.user.id}>${staffRole ? ` <@&${staffRole}>` : ""}`,
    embeds: [ticketEmbed], components: [row],
    allowedMentions: { users: [interaction.user.id], roles: staffRole ? [staffRole] : [] }
  });
  return interaction.reply({ content: `Your FPD ticket **#${ticketNumber}** has been created: <#${channel.id}>. Staff will assist you there.`, ephemeral: true });
}
async function closeTicket(interaction) {
  const ticket = db.tickets[interaction.channelId];
  if (!ticket || ticket.status !== "open") return interaction.reply({ content: "This channel isn't an open bot ticket.", ephemeral: true });
  if (interaction.user.id !== ticket.userId && !staffCheck(interaction)) return deny(interaction, "Only the ticket owner or configured staff can close this ticket.");
  await interaction.reply({ embeds: [embed("Ticket Closing", "Saving the transcript and closing this ticket…")], ephemeral: true });
  try {
    const messages = await interaction.channel.messages.fetch({ limit: 100 });
    const transcript = [...messages.values()].reverse().map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content}`).join("\n");
    const transcriptFile = Buffer.from(transcript || "No messages recorded.");
    const logChannel = settings(interaction.guildId).logChannel && interaction.guild.channels.cache.get(settings(interaction.guildId).logChannel);
    if (logChannel?.isTextBased()) await logChannel.send({ embeds: [embed("Ticket Transcript", `**Ticket:** ${interaction.channel.name}\n**Owner:** <@${ticket.userId}>\n**Closed by:** <@${interaction.user.id}>\n**Category:** ${ticketTypeLabel(ticket.type)}`)], files: [{ attachment: transcriptFile, name: `transcript-${interaction.channel.id}.txt` }] });
  } catch (e) { console.error("Transcript error:", e); }
  ticket.status = "closed"; ticket.closedAt = new Date().toISOString(); ticket.closedBy = interaction.user.id; saveData();
  await interaction.channel.send({ embeds: [embed("Ticket Closed", "This ticket has been closed. It will be removed in a few seconds.") ] });
  setTimeout(() => interaction.channel.delete("Ticket closed").catch(()=>{}), 5000);
}
const APPLICATION_QUESTIONS = {
  "Criminal Investigation Division": [
    ["experience", "Investigation RP experience?", "Describe experience or write None.", TextInputStyle.Paragraph],
    ["evidence", "How do you handle evidence in RP?", "Explain how you keep evidence organized and fair.", TextInputStyle.Paragraph],
    ["scenario", "Witness gives conflicting information?", "Describe your in-character response.", TextInputStyle.Paragraph],
    ["integrity", "Why are fairness and privacy important?", "Explain how you avoid bias and metagaming.", TextInputStyle.Paragraph],
    ["availability", "Availability and timezone?", "Example: Weekdays after 4 PM, PST.", TextInputStyle.Short]
  ],
  "K9 Division": [
    ["experience", "K9 or police RP experience?", "Describe experience or write None.", TextInputStyle.Paragraph],
    ["role", "What are a K9 handler's RP responsibilities?", "Focus on teamwork, roleplay rules, and communication.", TextInputStyle.Paragraph],
    ["scenario", "How do you keep K9 RP fair and realistic?", "Describe your in-character approach.", TextInputStyle.Paragraph],
    ["teamwork", "How do you work with officers and your K9?", "Explain your communication and teamwork.", TextInputStyle.Paragraph],
    ["availability", "Availability and timezone?", "Example: Weekdays after 4 PM, PST.", TextInputStyle.Short]
  ],
  "SWAT Division": [
    ["experience", "SWAT or law-enforcement RP experience?", "Describe experience or write None.", TextInputStyle.Paragraph],
    ["teamwork", "Why is communication important in SWAT RP?", "Explain how you contribute to a coordinated RP scene.", TextInputStyle.Paragraph],
    ["judgment", "What if an RP scene becomes unclear?", "Focus on server rules, communication, and de-escalation.", TextInputStyle.Paragraph],
    ["rules", "How do you keep intense RP fair?", "Explain how you avoid powergaming and metagaming.", TextInputStyle.Paragraph],
    ["availability", "Availability and timezone?", "Example: Weekdays after 4 PM, PST.", TextInputStyle.Short]
  ]
};
function applicationModal(type, page = "identity") {
  const modal = new ModalBuilder().setCustomId(`apply:${page}:${type}`)
    .setTitle(page === "identity" ? "Applicant Information" : `${type} - Questions`);
  const fields = page === "identity" ? [
    ["discordUser", "Discord username", "Your Discord username.", TextInputStyle.Short],
    ["robloxUser", "Roblox username", "Your Roblox account username.", TextInputStyle.Short],
    ["discordId", "Discord ID", "Your numeric Discord user ID.", TextInputStyle.Short],
    ["robloxId", "Roblox ID", "Your numeric Roblox user ID.", TextInputStyle.Short],
    ["profileUrl", "Roblox profile URL", "Paste your Roblox profile link.", TextInputStyle.Short]
  ] : APPLICATION_QUESTIONS[type];
  for (const [id, label, placeholder, style] of fields) {
    const input = new TextInputBuilder().setCustomId(id).setLabel(label).setPlaceholder(placeholder)
      .setStyle(style).setRequired(true).setMaxLength(600);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
  }
  return modal;
}
function applicationEmbeds(app) {
  const p = app.profile || {};
  const profileEmbed = embed(`Application Profile | ${app.id}`,
    `**Division:** ${app.type}\n**Applicant:** <@${app.userId}>\n**Discord username:** ${p.discordUser || "Not provided"}\n**Discord ID:** ${p.discordId || "Not provided"}\n**Roblox username:** ${p.robloxUser || "Not provided"}\n**Roblox ID:** ${p.robloxId || "Not provided"}\n**Roblox profile:** ${p.profileUrl || "Not provided"}\n**Status:** ${app.status}`);
  const answers = Object.entries(app.answers || {}).map(([k,v]) => `**${k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}:**\n${v}`).join("\n\n");
  return [profileEmbed, embed(`Division Questions | ${app.id}`, answers || "No answers provided.")];
}
client.once(Events.ClientReady, c => console.log(`Ready as ${c.user.tag}. South Florida RP bot online.`));
client.on(Events.MessageCreate, async message => {
  try {
    if (!message.guild || message.author.bot) return;
    const ticket = db.tickets[message.channelId];
    if (!ticket || ticket.status !== "open" || !isAiEnabledTicketType(ticket.type)) return;
    await handleTicketAiMessage({ message, ticket, db, saveData, settings });
  } catch (error) {
    console.error("Ticket AI error:", error);
  }
});
client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") return interaction.showModal(ticketModal(interaction.values[0]));
    if (interaction.isModalSubmit() && interaction.customId.startsWith("ticket_modal:")) {
      const type = interaction.customId.split(":")[1];
      if (!["support", "member_report", "staff_complaint", "department", "application", "basic_questions", "appeal"].includes(type)) {
        return interaction.reply({ content: "That ticket category is unavailable. Please use the ticket panel again.", ephemeral: true });
      }
      const subject = interaction.fields.getTextInputValue("ticket_subject").trim();
      const details = interaction.fields.getTextInputValue("ticket_details").trim();
      return createTicket(interaction, type, subject, details);
    }
    if (interaction.isStringSelectMenu() && interaction.customId === "application_select") return interaction.showModal(applicationModal(interaction.values[0]));
    if (interaction.isButton() && interaction.customId === "ticket_claim_btn") {
      const t = db.tickets[interaction.channelId];
      if (!t || t.status !== "open") return interaction.reply({ content: "Ticket is no longer open.", ephemeral: true });
      if (!staffCheck(interaction)) return deny(interaction);
      if (t.claimedBy && t.claimedBy !== interaction.user.id) {
        return interaction.reply({ content: `This ticket has already been claimed by <@${t.claimedBy}>.`, ephemeral: true });
      }
      if (t.claimedBy === interaction.user.id) return interaction.reply({ content: "You have already claimed this ticket.", ephemeral: true });
      t.claimedBy = interaction.user.id; t.claimedAt = new Date().toISOString(); saveData();
      return interaction.reply({ embeds: [embed("Ticket Claimed", `<@${interaction.user.id}> is now handling ticket **#${t.id || "—"}**. Please keep all updates in this channel.`)] });
    }
    if (interaction.isButton() && interaction.customId === "ticket_close_btn") return closeTicket(interaction);
    if (interaction.isModalSubmit() && interaction.customId.startsWith("apply:")) {
      const [, page, type] = interaction.customId.split(":");
      if (!APPLICATION_QUESTIONS[type]) return interaction.reply({ content: "That application type is unavailable.", ephemeral: true });
      const draftKey = `${interaction.guildId}:${interaction.user.id}`;
      db.applicationDrafts ||= {};
      if (page === "identity") {
        const profile = Object.fromEntries(["discordUser", "robloxUser", "discordId", "robloxId", "profileUrl"].map(k => [k, interaction.fields.getTextInputValue(k).trim()]));
        db.applicationDrafts[draftKey] = { type, profile, createdAt: Date.now() };
        saveData();
        return interaction.showModal(applicationModal(type, "answers"));
      }
      const draft = db.applicationDrafts[draftKey];
      if (!draft || draft.type !== type || Date.now() - draft.createdAt > 30 * 60 * 1000) {
        delete db.applicationDrafts[draftKey];
        saveData();
        return interaction.reply({ content: "Your application session expired. Please start again from /application-panel.", ephemeral: true });
      }
      const answers = Object.fromEntries(APPLICATION_QUESTIONS[type].map(([key]) => [key, interaction.fields.getTextInputValue(key).trim()]));
      const id = `SFRP-${Date.now().toString(36).toUpperCase()}`;
      db.applications[id] = { id, guildId: interaction.guildId, userId: interaction.user.id, type, profile: draft.profile, answers, status: "pending", submittedAt: new Date().toISOString() };
      delete db.applicationDrafts[draftKey];
      saveData();
      const reviewChannel = settings(interaction.guildId).applicationChannel && interaction.guild.channels.cache.get(settings(interaction.guildId).applicationChannel);
      if (reviewChannel?.isTextBased()) await reviewChannel.send({ content: `New application received. Staff: use /application-review id:${id}`, embeds: applicationEmbeds(db.applications[id]) });
      return interaction.reply({ embeds: [embed("Application Submitted", `Your **${type}** application has been received.\n**Reference:** ${id}\n\nStaff will review it. Please be patient.`)], ephemeral: true });
    }
    if (!interaction.isChatInputCommand()) return;
    const { commandName: cmd } = interaction;

    if (cmd === "onduty") {
      db.duty[interaction.guildId] ||= {};
      if (db.duty[interaction.guildId][interaction.user.id]) return interaction.reply({ content: "You are already marked on duty.", ephemeral: true });
      db.duty[interaction.guildId][interaction.user.id] = { startedAt: new Date().toISOString(), username: interaction.user.tag };
      saveData();
      return interaction.reply({ embeds: [embed("Duty Status Updated", "You are now **ON DUTY**.\nStarted: <t:" + Math.floor(Date.now()/1000) + ":t>")], ephemeral: true });
    }
    if (cmd === "offduty") {
      const active = db.duty[interaction.guildId]?.[interaction.user.id];
      if (!active) return interaction.reply({ content: "You are not currently marked on duty.", ephemeral: true });
      const minutes = Math.max(0, Math.round((Date.now() - Date.parse(active.startedAt)) / 60000));
      delete db.duty[interaction.guildId][interaction.user.id];
      saveData();
      return interaction.reply({ embeds: [embed("Duty Status Updated", "You are now **OFF DUTY**.\nSession length: **" + minutes + " minutes**.")] , ephemeral: true });
    }
    if (cmd === "status") {
      const active = Object.entries(db.duty[interaction.guildId] || {});
      const names = await Promise.all(active.slice(0, 20).map(async ([id, data]) => {
        const member = await interaction.guild.members.fetch(id).catch(() => null);
        return "• " + (member ? member.user.tag : data.username || id) + " — since <t:" + Math.floor(Date.parse(data.startedAt)/1000) + ":t>";
      }));
      return interaction.reply({ embeds: [embed("FPD Department Status", "**Members on duty:** " + active.length + "\n\n" + (names.length ? names.join("\n") : "No department members are currently on duty."))], ephemeral: true });
    }
    if (cmd === "myrank") {
      const rank = db.ranks[interaction.user.id]?.rank || "Not recorded";
      return interaction.reply({ embeds: [embed("My Department Rank", "**Member:** <@" + interaction.user.id + ">\n**Recorded rank:** " + rank)], ephemeral: true });
    }
    if (cmd === "roster") {
      const entries = Object.entries(db.ranks);
      const rows = await Promise.all(entries.slice(0, 25).map(async ([id, data]) => {
        const member = await interaction.guild.members.fetch(id).catch(() => null);
        return member ? "• <@" + id + "> — **" + (data.rank || "Unranked") + "**" : null;
      }));
      const visible = rows.filter(Boolean);
      return interaction.reply({ embeds: [embed("Department Roster", visible.length ? visible.join("\n") : "No department ranks have been recorded yet.")], ephemeral: true });
    }
    if (cmd === "divisions") {
      return interaction.reply({ embeds: [embed("FPD Divisions", "**Patrol Division** — General patrol, community calls, and routine roleplay response.\n\n**Criminal Investigation Division (CID)** — Fair investigations, evidence records, and follow-up roleplay.\n\n**K9 Division** — K9 handler teamwork and approved K9 roleplay.\n\n**SWAT Division** — Authorized specialized roleplay, teamwork, and de-escalation.\n\nAll divisions follow the same department rules and chain of command.")], ephemeral: true });
    }
    if (cmd === "rules") {
      const rules = [
        "Treat department members, civilians, and staff respectfully.",
        "Follow the chain of command; raise disagreements professionally.",
        "Remain professional in roleplay and department communications.",
        "Never misuse rank, permissions, or authority.",
        "Follow server roleplay rules; no RDM, VDM, powergaming, or metagaming.",
        "Keep radio communications clear and relevant.",
        "Wear your assigned division uniform while on duty.",
        "Use only vehicles approved for your role and division.",
        "Patrol members handle general calls and assist other divisions when appropriate.",
        "CID members investigate fairly and keep roleplay evidence organized.",
        "K9 handlers use K9 roleplay appropriately and communicate with their team.",
        "SWAT members participate only in authorized specialized roleplay and avoid unnecessary escalation.",
        "Respect every division; no division is automatically superior to another.",
        "Communicate planned absences; real-life responsibilities come first.",
        "Discipline must be consistent, proportionate, and allow members to explain their side."
      ];
      return interaction.reply({ embeds: [embed("FPD Department Rules", rules.map((r,i) => "**" + (i+1) + ".** " + r).join("\n"))], ephemeral: true });
    }
    if (cmd === "training") {
      return interaction.reply({ embeds: [embed("FPD Training Information", "**New Member Orientation** — Learn department rules, rank structure, and communications.\n\n**Patrol Training** — Practice professional roleplay, call handling, and teamwork.\n\n**Division Training** — CID, K9, and SWAT members follow their approved division-specific roleplay standards.\n\nContact your supervisor to arrange a training session. Training is roleplay-focused and must follow server rules.")], ephemeral: true });
    }
    if (["report", "complaint", "loa"].includes(cmd)) {
      const logId = settings(interaction.guildId).logChannel || process.env.MOD_LOG_CHANNEL_ID;
      const destination = logId && interaction.guild.channels.cache.get(logId);
      if (!destination?.isTextBased()) return interaction.reply({ content: "Department submissions are not configured yet. Ask an administrator to set a private log channel with /setup.", ephemeral: true });
      if (cmd === "report") {
        const details = interaction.options.getString("details");
        const record = { id: "RPT-" + Date.now().toString(36).toUpperCase(), guildId: interaction.guildId, userId: interaction.user.id, details, at: new Date().toISOString() };
        db.reports.unshift(record); saveData();
        await destination.send({ embeds: [embed("Department Report | " + record.id, "**Submitted by:** <@" + interaction.user.id + ">\n**Details:**\n" + details)], allowedMentions: { parse: [] } });
        return interaction.reply({ content: "Your report was submitted privately. Reference: **" + record.id + "**", ephemeral: true });
      }
      if (cmd === "complaint") {
        const details = interaction.options.getString("details");
        const subject = interaction.options.getUser("member");
        const record = { id: "CMP-" + Date.now().toString(36).toUpperCase(), guildId: interaction.guildId, userId: interaction.user.id, subjectId: subject?.id || null, details, at: new Date().toISOString() };
        db.complaints.unshift(record); saveData();
        await destination.send({ embeds: [embed("Confidential Department Complaint | " + record.id, "**Submitted by:** <@" + interaction.user.id + ">\n**About:** " + (subject ? "<@" + subject.id + ">" : "Not specified") + "\n**Details:**\n" + details, 0xC0392B)], allowedMentions: { parse: [] } });
        return interaction.reply({ content: "Your complaint was submitted privately. Reference: **" + record.id + "**", ephemeral: true });
      }
      const dates = interaction.options.getString("dates"), reason = interaction.options.getString("reason");
      const record = { id: "LOA-" + Date.now().toString(36).toUpperCase(), guildId: interaction.guildId, userId: interaction.user.id, dates, reason, at: new Date().toISOString(), status: "pending" };
      db.loaRequests.unshift(record); saveData();
      await destination.send({ embeds: [embed("Leave Request | " + record.id, "**Member:** <@" + interaction.user.id + ">\n**Dates:** " + dates + "\n**Reason:** " + reason + "\n**Status:** Pending")], allowedMentions: { parse: [] } });
      return interaction.reply({ content: "Your leave request was sent to department staff. Reference: **" + record.id + "**", ephemeral: true });
    }
    if (["ticket-close","ticket-add","ticket-remove","ticket-claim"].includes(cmd)) {
      const t = db.tickets[interaction.channelId];
      if (!t || t.status !== "open") return interaction.reply({ content: "Use this command inside an open ticket.", ephemeral: true });
      if (!staffCheck(interaction) && !(cmd === "ticket-close" && interaction.user.id === t.userId)) return deny(interaction);
    }
    if (cmd === "ticket") {
      if (!staffCheck(interaction)) return deny(interaction, "Only department staff can publish the official ticket panel.");
      const menu = new StringSelectMenuBuilder()
        .setCustomId("ticket_select")
        .setPlaceholder("🎫 Select the reason for your ticket")
        .setMinValues(1).setMaxValues(1)
        .addOptions(
          { label:"General Support", value:"support", description:"Questions, help, or general server support", emoji:"💬" },
          { label:"Member Report", value:"member_report", description:"Report a community member or roleplay concern", emoji:"📋" },
          { label:"Staff Complaint", value:"staff_complaint", description:"Submit a private concern about a staff member", emoji:"🛡️" },
          { label:"Department Inquiry", value:"department", description:"Questions about FPD, divisions, or department matters", emoji:"🚔" },
          { label:"Application Help", value:"application", description:"Help with an application or application status", emoji:"📝" },
          { label:"Basic Questions", value:"basic_questions", description:"Quick answers about the server and department", emoji:"❔" },
          { label:"Ban Appeal", value:"appeal", description:"Request a review of a server ban", emoji:"⚖️" }
        );
      const panel = embed("FPD | OFFICIAL SUPPORT CENTER",
        "Welcome to the **FPD Support Center**. Our team is here to help.\n\n" +
        "🎫 **OPEN A TICKET**\nSelect the category that best matches your request from the menu below. You will be asked for a short subject and details before a private channel is created.\n\n" +
        "🔒 **PRIVATE & CONFIDENTIAL**\nYour ticket is visible only to you and authorized department staff. Staff complaints are routed through the same private system.\n\n" +
        "📌 **PLEASE NOTE**\n• Open one ticket at a time.\n• Choose the correct category.\n• Include clear, accurate information.\n• Be respectful and patient while staff review your request.\n• Do not share passwords or other sensitive account information.\n\n**FPD Support Operations**",
        0x10243A
      );
      const serverIcon = interaction.guild.iconURL({ size: 256 });
      if (serverIcon) panel.setThumbnail(serverIcon);
      panel.setFooter({ text: "FPD • Department Support Services" });
      return interaction.reply({ embeds: [panel], components: [new ActionRowBuilder().addComponents(menu)] });
    }
    if (cmd === "ticket-close") return closeTicket(interaction);
    if (cmd === "ticket-add" || cmd === "ticket-remove") {
      const user = interaction.options.getUser("user");
      await interaction.channel.permissionOverwrites.edit(user.id, cmd === "ticket-add" ? { ViewChannel:true, SendMessages:true, ReadMessageHistory:true } : { ViewChannel:false });
      return interaction.reply({ embeds: [embed("Ticket Updated", cmd === "ticket-add" ? `Added <@${user.id}> to this ticket.` : `Removed <@${user.id}> from this ticket.`)] });
    }
    if (cmd === "ticket-claim") {
      const t = db.tickets[interaction.channelId];
      if (!t || t.status !== "open") return interaction.reply({ content: "Use this command inside an open ticket.", ephemeral: true });
      if (t.claimedBy && t.claimedBy !== interaction.user.id) return interaction.reply({ content: `This ticket has already been claimed by <@${t.claimedBy}>.`, ephemeral: true });
      if (t.claimedBy === interaction.user.id) return interaction.reply({ content: "You have already claimed this ticket.", ephemeral: true });
      t.claimedBy = interaction.user.id; t.claimedAt = new Date().toISOString(); saveData();
      return interaction.reply({ embeds: [embed("Ticket Claimed", `<@${interaction.user.id}> is now handling ticket **#${t.id || "—"}**.`)] });
    }
    if (["ban","kick","timeout","warn","warnings","clear","lock","unlock"].includes(cmd) && !modCheck(interaction)) return deny(interaction, "You need the appropriate Discord moderation permission.");
    if (cmd === "ban" || cmd === "kick" || cmd === "timeout") {
      const user = interaction.options.getUser("user"), reason = interaction.options.getString("reason") || "No reason provided";
      const member = await interaction.guild.members.fetch(user.id).catch(()=>null);
      if (member && member.id === interaction.user.id) return interaction.reply({ content:"You cannot moderate yourself.", ephemeral:true });
      if (member && !member.moderatable && !interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) return interaction.reply({ content:"Discord role hierarchy prevents this action.", ephemeral:true });
      if (cmd === "ban") await interaction.guild.members.ban(user.id, { reason });
      if (cmd === "kick") { if (!member) return interaction.reply({ content:"Member is not currently in the server.", ephemeral:true }); await member.kick(reason); }
      if (cmd === "timeout") { if (!member) return interaction.reply({ content:"Member is not currently in the server.", ephemeral:true }); await member.timeout(interaction.options.getInteger("minutes")*60000, reason); }
      await logAction(interaction.guild, cmd, user, reason, interaction.user);
      return interaction.reply({ embeds: [embed("Moderation Action", `**Action:** ${cmd}\n**Member:** <@${user.id}>\n**Reason:** ${reason}`)] });
    }
    if (cmd === "warn") {
      const user = interaction.options.getUser("user"), reason = interaction.options.getString("reason");
      db.warnings[user.id] ||= []; db.warnings[user.id].push({ reason, moderator:interaction.user.id, at:new Date().toISOString() }); saveData();
      await logAction(interaction.guild,"warn",user,reason,interaction.user);
      return interaction.reply({ embeds:[embed("Warning Issued", `<@${user.id}> has been warned.\n**Reason:** ${reason}`)] });
    }
    if (cmd === "warnings") {
      const user = interaction.options.getUser("user"), list = db.warnings[user.id] || [];
      return interaction.reply({ embeds:[embed(`Warnings for ${user.tag}`, list.length ? list.slice(-10).map((w,i)=>`**${i+1}.** ${w.reason} — <@${w.moderator}> (${new Date(w.at).toLocaleDateString()})`).join("\n") : "No recorded warnings.")], ephemeral:true });
    }
    if (cmd === "clear") {
      const amount = interaction.options.getInteger("amount");
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await logAction(interaction.guild,"clear",interaction.channel,`Deleted ${deleted.size} messages`,interaction.user);
      return interaction.reply({ content:`Deleted ${deleted.size} recent messages.`, ephemeral:true });
    }
    if (cmd === "lock" || cmd === "unlock") {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone.id, { SendMessages:cmd === "lock" ? false : null });
      await logAction(interaction.guild,cmd,interaction.channel,cmd === "lock" ? "Channel locked" : "Channel unlocked",interaction.user);
      return interaction.reply({ embeds:[embed("Channel Updated", cmd === "lock" ? "This channel is now locked for @everyone." : "This channel is now unlocked for @everyone.")] });
    }
    if (cmd === "modlogs") {
      if (!staffCheck(interaction) && !modCheck(interaction)) return deny(interaction);
      const user = interaction.options.getUser("user"), rows = db.modlogs.filter(x=>x.guildId===interaction.guildId && (!user || x.target===user.id)).slice(0,10);
      return interaction.reply({ embeds:[embed("Recent Moderation Logs", rows.length ? rows.map(x=>`**${x.action}** | <@${x.target}> | <@${x.moderator}>\n${x.reason} | ${x.id}`).join("\n\n") : "No records found.")], ephemeral:true });
    }
    if (cmd === "application-panel") {
      if (!staffCheck(interaction)) return deny(interaction);
      const menu = new StringSelectMenuBuilder().setCustomId("application_select").setPlaceholder("Choose a position to apply for").addOptions(
        {label:"Criminal Investigation Division",value:"Criminal Investigation Division",description:"Apply for CID"},{label:"K9 Division",value:"K9 Division",description:"Apply for the K9 unit"},{label:"SWAT Division",value:"SWAT Division",description:"Apply for SWAT"}
      );
      return interaction.reply({ embeds:[embed("South Florida RP | Applications", "Select a role below to start your application. All submissions are reviewed by the appropriate staff team.")], components:[new ActionRowBuilder().addComponents(menu)] });
    }
    if (cmd === "application-review" || cmd === "application-accept" || cmd === "application-deny") {
      if (!staffCheck(interaction)) return deny(interaction);
      const id = interaction.options.getString("id"), app = db.applications[id];
      if (!app || app.guildId !== interaction.guildId) return interaction.reply({ content:"Application ID not found.", ephemeral:true });
      if (cmd === "application-review") return interaction.reply({ embeds: applicationEmbeds(app), ephemeral:true });
      if (app.status !== "pending") return interaction.reply({ content:`This application was already ${app.status}.`, ephemeral:true });
      if (cmd === "application-accept") {
        app.status="accepted"; app.reviewedBy=interaction.user.id; app.reviewedAt=new Date().toISOString(); app.notes=interaction.options.getString("notes")||"";
        const roleId=settings(interaction.guildId).departmentRole;
        if(roleId) await interaction.guild.members.fetch(app.userId).then(m=>m.roles.add(roleId,"Application accepted")).catch(()=>{});
        await interaction.guild.members.fetch(app.userId).then(m=>m.send({embeds:[embed("Application Accepted", `Your **${app.type}** application for South Florida RP has been accepted. Please contact staff for next steps.`)]})).catch(()=>{});
      } else {
        app.status="denied"; app.reviewedBy=interaction.user.id; app.reviewedAt=new Date().toISOString(); app.reason=interaction.options.getString("reason");
        await interaction.guild.members.fetch(app.userId).then(m=>m.send({embeds:[embed("Application Update", `Your **${app.type}** application was not accepted at this time.\n**Feedback:** ${app.reason}` ,0xC0392B)]})).catch(()=>{});
      }
      saveData(); await logAction(interaction.guild,cmd,app.userId,app.status,interaction.user);
      return interaction.reply({ embeds:[embed("Application Updated", `Application ${id} marked **${app.status}**.`)] });
    }
    if (cmd === "promote") {
      if (!staffCheck(interaction)) return deny(interaction);
      const user = interaction.options.getUser("user");
      const role = interaction.options.getRole("role");
      const reason = interaction.options.getString("reason");
      if (role.id === interaction.guild.id || role.managed) return interaction.reply({ content: "That role cannot be assigned manually. Please select a normal department role.", ephemeral: true });
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member) return interaction.reply({ content: "That member is not in this server.", ephemeral: true });
      const botMember = interaction.guild.members.me;
      if (!botMember?.permissions.has(PermissionFlagsBits.ManageRoles) || role.position >= botMember.roles.highest.position) {
        return interaction.reply({ content: "I cannot assign that role. Give the bot Manage Roles permission and move its highest role above the selected department role.", ephemeral: true });
      }
      try {
        await member.roles.add(role, "Department promotion by " + interaction.user.tag + ": " + reason);
      } catch (error) {
        console.error("Promotion role assignment failed:", error);
        return interaction.reply({ content: "The promotion role could not be assigned. Check the bot's Manage Roles permission and role hierarchy. No promotion record was saved.", ephemeral: true });
      }
      const rank = role.name;
      db.ranks[user.id] = { rank, roleId: role.id, updatedBy: interaction.user.id, updatedAt: new Date().toISOString(), reason };
      saveData();
      await logAction(interaction.guild, "promote", user, "Promoted to " + rank + ". Reason: " + reason, interaction.user);
      const announcement = embed("Department Promotion", "<@" + user.id + "> has been promoted!\n\n**New rank:** " + rank + "\n**Promoted by:** <@" + interaction.user.id + ">\n**Reason:** " + reason);
      await interaction.channel.send({ embeds: [announcement], allowedMentions: { users: [user.id, interaction.user.id] } });
      await member.send({ embeds: [embed("Congratulations on Your Promotion!", "Your department promotion has been recorded.\n\n**New rank:** " + rank + "\n**Promoted by:** " + interaction.user.tag + "\n**Reason:** " + reason)] }).catch(() => {});
      return interaction.reply({ content: "Successfully promoted <@" + user.id + ">, assigned **" + role.name + "**, and posted the announcement.", ephemeral: true });
    }
    if (cmd === "demote") {
      if (!staffCheck(interaction)) return deny(interaction);
      const user = interaction.options.getUser("user"), rank = interaction.options.getString("rank");
      const reason = interaction.options.getString("reason");
      db.ranks[user.id] = { rank, updatedBy: interaction.user.id, updatedAt: new Date().toISOString(), reason };
      saveData();
      await logAction(interaction.guild, "demote", user, reason + " (New recorded rank: " + rank + ")", interaction.user);
      await interaction.guild.members.fetch(user.id).then(m => m.send({ embeds: [embed("Department Rank Update", "Your recorded department rank is now **" + rank + "**.\n**Reason:** " + reason)] })).catch(() => {});
      return interaction.reply({ embeds: [embed("Rank Updated", "<@" + user.id + "> has been recorded as **" + rank + "**.\n**Reason:** " + reason)] });
    }
    if (cmd === "setup") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator) && !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return deny(interaction);
      const s=settings(interaction.guildId);
      for(const [key,name] of [["logChannel","log-channel"],["applicationChannel","application-channel"],["staffRole","staff-role"],["departmentRole","department-role"]]) { const v=interaction.options.get(name); if(v) s[key]=v.id; }
      saveData();
      return interaction.reply({embeds:[embed("Setup Saved","Configuration updated. Set a staff role to enable ticket claiming and application administration.")],ephemeral:true});
    }
    if (cmd === "embed" || cmd === "announce") {
      if (!staffCheck(interaction)) return deny(interaction);
      const title=interaction.options.getString("title"), message=interaction.options.getString("message");
      const colorText=cmd==="embed" ? interaction.options.getString("color") : null;
      const color=colorText && /^[0-9A-Fa-f]{6}$/.test(colorText) ? Number.parseInt(colorText,16) : BRAND;
      const card=embed(title,message,color);
      const target=cmd==="announce" ? interaction.options.getChannel("channel") || interaction.channel : interaction.channel;
      await target.send({embeds:[card]});
      return interaction.reply({content:`Embed published in <#${target.id}>.`,ephemeral:true});
    }
    if (cmd === "userinfo") {
      const user=interaction.options.getUser("user")||interaction.user, member=await interaction.guild.members.fetch(user.id).catch(()=>null), rank=db.ranks[user.id]?.rank||"Not recorded";
      return interaction.reply({embeds:[embed(`Member Information | ${user.tag}`, `**User:** <@${user.id}>\n**ID:** ${user.id}\n**Account created:** <t:${Math.floor(user.createdTimestamp/1000)}:D>\n**Joined server:** ${member ? `<t:${Math.floor(member.joinedTimestamp/1000)}:D>` : "Not in server"}\n**Department rank:** ${rank}\n**Warnings:** ${(db.warnings[user.id]||[]).length}`)]});
    }
    if (cmd === "help") {
      const help=[["/onduty","Clock in for department duty"],["/offduty","Clock out and record session length"],["/status","View members currently on duty"],["/roster","View recorded department ranks"],["/myrank","Check your department rank"],["/divisions","View department divisions"],["/rules","View the 15 department rules"],["/report","Submit a private department report"],["/complaint","Submit a confidential complaint"],["/loa","Request a leave of absence"],["/training","View training information"],["/ticket","Post ticket panel"],["/ticket-close","Close ticket and transcript"],["/ticket-add","Add member to ticket"],["/ticket-remove","Remove member from ticket"],["/ticket-claim","Claim ticket"],["/ban","Ban member"],["/kick","Kick member"],["/timeout","Timeout member"],["/warn","Issue warning"],["/warnings","View warnings"],["/clear","Bulk-delete messages"],["/lock","Lock channel"],["/unlock","Unlock channel"],["/modlogs","View moderation logs"],["/application-panel","Post applications"],["/application-review","Review application"],["/application-accept","Accept application"],["/application-deny","Deny application"],["/promote","Record promotion"],["/demote","Record demotion"],["/setup","Configure bot"],["/embed","Publish custom embed"],["/announce","Publish announcement"],["/userinfo","Member information"],["/help","Show command list"]];
      return interaction.reply({embeds:[embed("South Florida RP | Bot Command Guide",help.map(([c,d])=>`**${c}** — ${d}`).join("\n"))],ephemeral:true});
    }
  } catch (error) {
    console.error("Interaction error:",error);
    const message="Something went wrong while handling that command. Check bot permissions and logs.";
    if(interaction.replied||interaction.deferred) await interaction.followUp({content:message,ephemeral:true}).catch(()=>{});
    else await interaction.reply({content:message,ephemeral:true}).catch(()=>{});
  }
});
client.login(process.env.DISCORD_TOKEN);