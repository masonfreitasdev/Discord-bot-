const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  PermissionFlagsBits,
  AttachmentBuilder
} = require("discord.js");
const crypto = require("node:crypto");

const BRAND = "SHORELINE DISTRICT • ER:LC ROLEPLAY";
const NAVY = 0x0B1F3A;
const TYPES = {
  support: { label: "General Support", emoji: "🎫", slug: "support" },
  staff: { label: "Staff Report", emoji: "🛡️", slug: "staff-report" },
  application: { label: "Department Application", emoji: "📋", slug: "application" },
  loa: { label: "Leave of Absence", emoji: "🗓️", slug: "loa" },
  leadership: { label: "Leadership Ticket", emoji: "👑", slug: "leadership" }
};

function embed(title, description) {
  return new EmbedBuilder().setColor(NAVY).setTitle(title).setDescription(description).setFooter({ text: BRAND }).setTimestamp();
}
function getStore(db, guildId) {
  db.tickets ||= {};
  db.tickets[guildId] ||= { open: {}, counter: 0 };
  db.tickets[guildId].open ||= {};
  db.tickets[guildId].transcripts ||= [];
  return db.tickets[guildId];
}
function isStaff(member) {
  return member.permissions.has(PermissionFlagsBits.ManageChannels) ||
    member.permissions.has(PermissionFlagsBits.Administrator) ||
    (process.env.TICKET_STAFF_ROLE_ID && member.roles.cache.has(process.env.TICKET_STAFF_ROLE_ID));
}
function panelRows() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId("sd_ticket:select")
    .setPlaceholder("Choose a ticket category…")
    .addOptions(Object.entries(TYPES).map(([value, t]) => ({ label: t.label, value, emoji: t.emoji, description: "Open a private " + t.label.toLowerCase() + " ticket" })));
  return [new ActionRowBuilder().addComponents(menu)];
}
async function openModal(interaction, type) {
  const modal = new ModalBuilder().setCustomId("sd_ticket:modal:" + type).setTitle(TYPES[type].label);
  const topic = new TextInputBuilder().setCustomId("topic").setLabel("What do you need help with?")
    .setStyle(TextInputStyle.Paragraph).setMinLength(5).setMaxLength(1000).setRequired(true)
    .setPlaceholder("Explain your request clearly. Keep it within server rules.");
  modal.addComponents(new ActionRowBuilder().addComponents(topic));
  await interaction.showModal(modal);
}
async function createTicket(interaction, type, topic, client, db, saveData) {
  const guild = interaction.guild;
  const store = getStore(db, guild.id);
  const existing = store.open[interaction.user.id];
  if (existing && guild.channels.cache.has(existing.channelId)) {
    return interaction.reply({ content: "You already have an open ticket: <#" + existing.channelId + ">", ephemeral: true });
  }
  store.counter += 1;
  const number = String(store.counter).padStart(4, "0");
  const t = TYPES[type];
  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
    { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.AttachFiles] }
  ];
  if (process.env.TICKET_STAFF_ROLE_ID && guild.roles.cache.has(process.env.TICKET_STAFF_ROLE_ID)) {
    overwrites.push({ id: process.env.TICKET_STAFF_ROLE_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
  }
  let parent = process.env.TICKET_CATEGORY_ID && guild.channels.cache.get(process.env.TICKET_CATEGORY_ID);
  if (parent?.type !== ChannelType.GuildCategory) parent = null;
  const channel = await guild.channels.create({
    name: "ticket-" + number + "-" + t.slug,
    type: ChannelType.GuildText,
    parent: parent?.id,
    topic: "Ticket #" + number + " • " + t.label + " • Opened by " + interaction.user.tag,
    permissionOverwrites: overwrites,
    reason: "Private RP support ticket opened through ticket panel"
  });
  store.open[interaction.user.id] = { channelId: channel.id, number, type, openerId: interaction.user.id, claimedBy: null, openedAt: Date.now() };
  saveData();
  const controls = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("sd_ticket:claim:" + interaction.user.id).setLabel("Claim Ticket").setEmoji("🛡️").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("sd_ticket:close:" + interaction.user.id).setLabel("Close Ticket").setEmoji("🔒").setStyle(ButtonStyle.Danger)
  );
  await channel.send({
    content: "<@" + interaction.user.id + ">" + (process.env.TICKET_STAFF_ROLE_ID ? " <@&" + process.env.TICKET_STAFF_ROLE_ID + ">" : ""),
    embeds: [embed("🎫 " + t.label + " • Ticket #" + number, "**Opened by:** <@" + interaction.user.id + ">\n**Category:** " + t.label + "\n**Status:** Open\n\n**Request details**\n" + topic + "\n\nA staff member will respond when available. Please keep this channel respectful and on-topic.")],
    components: [controls]
  });
  return interaction.reply({ content: "Your private ticket has been created: <#" + channel.id + ">", ephemeral: true });
}
function transcriptKey() {
  const raw = process.env.TICKET_TRANSCRIPT_KEY;
  if (!raw || !/^[a-f0-9]{64}$/i.test(raw)) return null;
  return Buffer.from(raw, "hex");
}
function encryptTranscript(text) {
  const key = transcriptKey();
  if (!key) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return { iv: iv.toString("hex"), tag: cipher.getAuthTag().toString("hex"), data: encrypted.toString("base64") };
}
function decryptTranscript(record) {
  const key = transcriptKey();
  if (!key) throw new Error("TICKET_TRANSCRIPT_KEY is missing or invalid.");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(record.iv, "hex"));
  decipher.setAuthTag(Buffer.from(record.tag, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(record.data, "base64")), decipher.final()]);
}
async function closeTicket(interaction, openerId, db, saveData) {
  const store = getStore(db, interaction.guildId);
  const record = Object.values(store.open).find(t => t.channelId === interaction.channelId);
  if (!record) return interaction.reply({ content: "This channel isn't a tracked ticket.", ephemeral: true });
  if (interaction.user.id !== openerId && interaction.user.id !== record.openerId && !isStaff(interaction.member)) {
    return interaction.reply({ content: "Only the ticket opener or authorized staff can close this ticket.", ephemeral: true });
  }
  await interaction.deferReply({ ephemeral: true });
  const messages = await interaction.channel.messages.fetch({ limit: 100 }).catch(() => null);
  let transcript = "Ticket #" + record.number + " transcript\nChannel: " + interaction.channel.name + "\nClosed by: " + interaction.user.tag + "\n\n";
  if (messages) transcript += [...messages.values()].sort((a,b)=>a.createdTimestamp-b.createdTimestamp).map(m => "[" + new Date(m.createdTimestamp).toISOString() + "] " + m.author.tag + ": " + (m.content || "[attachment/embed]") + (m.attachments.size ? " Attachments: " + [...m.attachments.values()].map(a=>a.url).join(", ") : "")).join("\n");
  const encrypted = encryptTranscript(transcript);
  if (encrypted) {
    store.transcripts.push({ number: record.number, type: record.type, openerId: record.openerId, closedBy: interaction.user.id, closedAt: Date.now(), ...encrypted });
    if (store.transcripts.length > 100) store.transcripts.splice(0, store.transcripts.length - 100);
  }
  const logChannel = process.env.TICKET_LOG_CHANNEL_ID && interaction.guild.channels.cache.get(process.env.TICKET_LOG_CHANNEL_ID);
  if (logChannel?.isTextBased()) {
    const files = encrypted ? [new AttachmentBuilder(Buffer.from(JSON.stringify({ algorithm: "AES-256-GCM", ...encrypted }, null, 2), "utf8"), { name: "ticket-" + record.number + "-encrypted.json" })] : [];
    await logChannel.send({ embeds: [embed("Ticket Closed • #" + record.number, "**Category:** " + TYPES[record.type].label + "\n**Opened by:** <@" + record.openerId + ">\n**Closed by:** <@" + interaction.user.id + ">\n**Transcript:** " + (encrypted ? "Encrypted and stored. Use /ticket transcript to retrieve it." : "Not saved: configure a valid TICKET_TRANSCRIPT_KEY."))], files }).catch(console.error);
  }
  saveData();
  delete store.open[record.openerId];
  saveData();
  await interaction.editReply("Ticket closed. Transcript was sent to the configured log channel, if available. This channel will be archived shortly.");
  await interaction.channel.setName("closed-" + interaction.channel.name).catch(() => {});
  await interaction.channel.permissionOverwrites.edit(record.openerId, { SendMessages: false }).catch(() => {});
}
module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Shoreline District private ticket system.")
    .addSubcommand(s => s.setName("panel").setDescription("Post the branded ticket panel (Manage Channels required)."))
    .addSubcommand(s => s.setName("close").setDescription("Close this ticket and send a transcript."))
    .addSubcommand(s => s.setName("claim").setDescription("Claim this ticket as staff."))
    .addSubcommand(s => s.setName("add").setDescription("Add a member to this ticket.").addUserOption(o => o.setName("member").setDescription("Member to add").setRequired(true)))
    .addSubcommand(s => s.setName("remove").setDescription("Remove a member from this ticket.").addUserOption(o => o.setName("member").setDescription("Member to remove").setRequired(true)))
    .addSubcommand(s => s.setName("transcript").setDescription("Retrieve a decrypted closed-ticket transcript.").addStringOption(o => o.setName("number").setDescription("Ticket number, e.g. 0001").setRequired(true))),

  async execute(interaction, client, db, saveData) {
    const sub = interaction.options.getSubcommand();
    if (sub === "transcript") {
      if (!isStaff(interaction.member)) return interaction.reply({ content: "Authorized ticket staff only.", ephemeral: true });
      const store = getStore(db, interaction.guildId);
      const number = interaction.options.getString("number", true).replace(/^#/, "");
      const record = store.transcripts.find(t => t.number === number);
      if (!record) return interaction.reply({ content: "No encrypted transcript found for ticket #" + number + ".", ephemeral: true });
      try {
        const clear = decryptTranscript(record);
        return interaction.reply({ content: "Decrypted transcript for ticket #" + number + ". Keep this file confidential.", files: [new AttachmentBuilder(clear, { name: "ticket-" + number + "-transcript.txt" })], ephemeral: true });
      } catch (error) {
        return interaction.reply({ content: "Unable to decrypt transcript. Check that TICKET_TRANSCRIPT_KEY matches the key used when it was encrypted.", ephemeral: true });
      }
    }
    if (sub === "panel") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({ content: "Manage Channels permission is required to post the ticket panel.", ephemeral: true });
      const panel = embed("SHORELINE DISTRICT • SUPPORT CENTER", "Need assistance with the Shoreline District ER:LC roleplay server? Open a private ticket using the menu below.\n\n**🎫 General Support** — questions and server help\n**🛡️ Staff Report** — report a server concern privately\n**📋 Department Application** — apply to apply to an ER:LC department\n**🗓️ Leave of Absence** — request time away\n**👑 Leadership Ticket** — leadership-level questions\n\n**Private • Organized • Staff-assisted**\nPlease open one ticket at a time and keep all content within Discord and ER:LC rules.");
      panel.setThumbnail(interaction.client.user.displayAvatarURL());
      await interaction.channel.send({ embeds: [panel], components: panelRows() });
      return interaction.reply({ content: "Ticket panel posted.", ephemeral: true });
    }
    if (sub === "close") return closeTicket(interaction, interaction.user.id, db, saveData);
    const store = getStore(db, interaction.guildId);
    const record = Object.values(store.open).find(t => t.channelId === interaction.channelId);
    if (!record) return interaction.reply({ content: "Use this command inside an open ticket channel.", ephemeral: true });
    if (sub === "claim") {
      if (!isStaff(interaction.member)) return interaction.reply({ content: "Authorized ticket staff only.", ephemeral: true });
      record.claimedBy = interaction.user.id;
      saveData();
      return interaction.reply({ embeds: [embed("Ticket Claimed", "This ticket is now assigned to <@" + interaction.user.id + ">.")] });
    }
    if (!isStaff(interaction.member) && interaction.user.id !== record.openerId) return interaction.reply({ content: "Ticket opener or authorized staff only.", ephemeral: true });
    const user = interaction.options.getUser("member", true);
    if (sub === "add") {
      await interaction.channel.permissionOverwrites.edit(user.id, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
      return interaction.reply({ content: user.toString() + " was added to this ticket." });
    }
    if (sub === "remove") {
      if (user.id === record.openerId) return interaction.reply({ content: "You can't remove the ticket opener.", ephemeral: true });
      await interaction.channel.permissionOverwrites.delete(user.id).catch(() => {});
      return interaction.reply({ content: user.toString() + " was removed from this ticket." });
    }
  },

  async handleComponent(interaction, client, db, saveData) {
    if (interaction.isStringSelectMenu() && interaction.customId === "sd_ticket:select") {
      return openModal(interaction, interaction.values[0]);
    }
    if (interaction.isModalSubmit() && interaction.customId.startsWith("sd_ticket:modal:")) {
      const type = interaction.customId.split(":")[2];
      if (!TYPES[type]) return interaction.reply({ content: "Unknown ticket category.", ephemeral: true });
      return createTicket(interaction, type, interaction.fields.getTextInputValue("topic"), client, db, saveData);
    }
    if (interaction.isButton() && interaction.customId.startsWith("sd_ticket:")) {
      const [, action, openerId] = interaction.customId.split(":");
      if (action === "claim") {
        if (!isStaff(interaction.member)) return interaction.reply({ content: "Authorized ticket staff only.", ephemeral: true });
        const store = getStore(db, interaction.guildId);
        const record = Object.values(store.open).find(t => t.channelId === interaction.channelId);
        if (!record) return interaction.reply({ content: "Ticket record not found.", ephemeral: true });
        record.claimedBy = interaction.user.id;
        saveData();
        return interaction.reply({ embeds: [embed("Ticket Claimed", "Assigned to <@" + interaction.user.id + ">.")] });
      }
      if (action === "close") return closeTicket(interaction, openerId, db, saveData);
    }
  }
};
