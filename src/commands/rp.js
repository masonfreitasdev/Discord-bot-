const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const BRAND = "Shoreline District • ER:LC RP";
const BLUE = 0x102A43;
const MAX_TEXT = 1500;

function makeEmbed(title, description) {
  return new EmbedBuilder().setColor(BLUE).setTitle(title).setDescription(description).setFooter({ text: BRAND }).setTimestamp();
}

function storeFor(db, guildId) {
  if (!db.guilds) db.guilds = {};
  if (!db.guilds[guildId]) db.guilds[guildId] = { duty: {}, reports: [], loa: [] };
  const s = db.guilds[guildId];
  s.duty ||= {};
  s.reports ||= [];
  s.loa ||= [];
  return s;
}

async function sendToStaff(interaction, title, description) {
  const channel = interaction.guild.channels.cache.find(c => c.name === "staff-reports" && c.isTextBased());
  if (!channel) return false;
  await channel.send({ embeds: [makeEmbed(title, description)] });
  return true;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("rp")
    .setDescription("Shoreline District ER:LC roleplay server utilities.")
    .addSubcommand(s => s.setName("announce").setDescription("Post an official RP announcement (Manage Server).")
      .addStringOption(o => o.setName("title").setDescription("Announcement title").setRequired(true).setMaxLength(200))
      .addStringOption(o => o.setName("message").setDescription("Announcement text").setRequired(true).setMaxLength(3500))
      .addChannelOption(o => o.setName("channel").setDescription("Channel to post in; defaults here")))
    .addSubcommand(s => s.setName("report").setDescription("Send a private staff report.")
      .addStringOption(o => o.setName("details").setDescription("Roleplay concern or server-rule issue").setRequired(true).setMaxLength(MAX_TEXT)))
    .addSubcommand(s => s.setName("loa").setDescription("Submit a roleplay leave-of-absence request.")
      .addStringOption(o => o.setName("dates").setDescription("Expected absence period").setRequired(true).setMaxLength(100))
      .addStringOption(o => o.setName("reason").setDescription("Optional explanation").setMaxLength(500)))
    .addSubcommand(s => s.setName("userinfo").setDescription("View member information.")
      .addUserOption(o => o.setName("member").setDescription("Member to inspect")))
    .addSubcommand(s => s.setName("duty").setDescription("Manage your RP event/staff duty log.")
      .addStringOption(o => o.setName("action").setDescription("Start, end, or list active sessions").setRequired(true)
        .addChoices({ name: "Start", value: "start" }, { name: "End", value: "end" }, { name: "List active", value: "list" }))),

  async execute(interaction, client, db, saveData) {
    const sub = interaction.options.getSubcommand();

    if (sub === "announce") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return interaction.reply({ content: "Manage Server permission is required.", ephemeral: true });
      }
      const title = interaction.options.getString("title", true);
      const message = interaction.options.getString("message", true);
      const channel = interaction.options.getChannel("channel") || interaction.channel;
      if (!channel?.isTextBased() || !channel.send) return interaction.reply({ content: "Choose a text channel.", ephemeral: true });
      await channel.send({ embeds: [makeEmbed(title, message)] });
      return interaction.reply({ content: "Announcement posted.", ephemeral: true });
    }

    if (sub === "report") {
      const details = interaction.options.getString("details", true);
      const delivered = await sendToStaff(interaction, "Private RP Staff Report", "**From:** " + interaction.user.tag + " (<@" + interaction.user.id + ">)\n**Details:**\n" + details);
      if (!delivered) return interaction.reply({ content: "I couldn't find an accessible #staff-reports channel. Please contact a server moderator privately.", ephemeral: true });
      const s = storeFor(db, interaction.guildId);
      s.reports.unshift({ userId: interaction.user.id, details, at: Date.now() });
      s.reports = s.reports.slice(0, 100);
      saveData();
      return interaction.reply({ content: "Your report was sent privately to staff.", ephemeral: true });
    }

    if (sub === "loa") {
      const dates = interaction.options.getString("dates", true);
      const reason = interaction.options.getString("reason") || "No reason supplied";
      const delivered = await sendToStaff(interaction, "RP Leave Request", "**Member:** <@" + interaction.user.id + ">\n**Dates:** " + dates + "\n**Reason:** " + reason);
      if (!delivered) return interaction.reply({ content: "I couldn't find an accessible #staff-reports channel. Please contact a server moderator.", ephemeral: true });
      const s = storeFor(db, interaction.guildId);
      s.loa.unshift({ userId: interaction.user.id, dates, reason, at: Date.now() });
      s.loa = s.loa.slice(0, 100);
      saveData();
      return interaction.reply({ content: "Your leave request was sent privately to staff.", ephemeral: true });
    }

    if (sub === "userinfo") {
      const user = interaction.options.getUser("member") || interaction.user;
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      const joined = member?.joinedTimestamp ? "<t:" + Math.floor(member.joinedTimestamp / 1000) + ":R>" : "Not available";
      const created = "<t:" + Math.floor(user.createdTimestamp / 1000) + ":R>";
      const roles = member ? member.roles.cache.filter(r => r.id !== interaction.guild.id).map(r => r.name).slice(0, 15).join(", ") || "None" : "Member not found in this server";
      return interaction.reply({ embeds: [makeEmbed("Member Info • " + user.tag, "**User:** <@" + user.id + ">\n**Account created:** " + created + "\n**Joined server:** " + joined + "\n**Roles:** " + roles)] });
    }

    if (sub === "duty") {
      const s = storeFor(db, interaction.guildId);
      const action = interaction.options.getString("action", true);
      if (action === "start") {
        if (s.duty[interaction.user.id]) return interaction.reply({ content: "You're already clocked in.", ephemeral: true });
        s.duty[interaction.user.id] = Date.now();
        saveData();
        return interaction.reply({ content: "Clocked in. Keep all duty activity within server rules and fictional RP.", ephemeral: true });
      }
      if (action === "end") {
        const started = s.duty[interaction.user.id];
        if (!started) return interaction.reply({ content: "You aren't clocked in.", ephemeral: true });
        delete s.duty[interaction.user.id];
        saveData();
        const minutes = Math.max(1, Math.round((Date.now() - started) / 60000));
        return interaction.reply({ content: "Clocked out. RP duty session: " + minutes + " minute(s).", ephemeral: true });
      }
      const active = Object.entries(s.duty);
      const body = active.length ? active.map(([id, time]) => "<@" + id + "> — started <t:" + Math.floor(time / 1000) + ":R>").join("\n") : "No active duty sessions.";
      return interaction.reply({ embeds: [makeEmbed("Active RP Duty", body)], ephemeral: true });
    }
  }
};
