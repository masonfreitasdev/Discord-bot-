const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

const BRAND = "Shoreline Mafia • ER:LC Roleplay";
const BLUE = 0x102A43;
const RANKS = ["Boss", "OG", "Shot Caller", "Member", "Prospect"];

function getGangData(db, guildId) {
  if (!db.gangs) db.gangs = {};
  if (!db.gangs[guildId]) db.gangs[guildId] = { roster: {}, territory: "Chinatown, River City", activity: [] };
  return db.gangs[guildId];
}

function makeEmbed(title, description) {
  return new EmbedBuilder().setColor(BLUE).setTitle(title).setDescription(description).setFooter({ text: BRAND }).setTimestamp();
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("gang")
    .setDescription("Shoreline Mafia roleplay management and information.")
    .addSubcommand(s => s.setName("info").setDescription("View the crew profile and fictional RP territory."))
    .addSubcommand(s => s.setName("roster").setDescription("View the recorded RP crew roster."))
    .addSubcommand(s => s.setName("ranks").setDescription("View the crew's roleplay rank ladder."))
    .addSubcommand(s => s.setName("rules").setDescription("View the Shoreline Mafia RP rules."))
    .addSubcommand(s => s.setName("recruit").setDescription("Record a new roleplay recruit.").addUserOption(o => o.setName("member").setDescription("Discord member joining the RP crew").setRequired(true)))
    .addSubcommand(s => s.setName("rank").setDescription("Set a member's roleplay rank (staff only).").addUserOption(o => o.setName("member").setDescription("Crew member").setRequired(true)).addStringOption(o => o.setName("rank").setDescription("New RP rank").setRequired(true).addChoices(...RANKS.map(r => ({ name: r, value: r }))))
    .addSubcommand(s => s.setName("territory").setDescription("View or set the crew's fictional ER:LC RP turf.").addStringOption(o => o.setName("location").setDescription("RP location name; leave blank to view").setMaxLength(100)))
    .addSubcommand(s => s.setName("activity").setDescription("Record a non-violent crew roleplay event.").addStringOption(o => o.setName("details").setDescription("Describe the RP meetup, car show, or story event").setRequired(true).setMaxLength(500)),

  async execute(interaction, client, db, saveData) {
    const sub = interaction.options.getSubcommand();
    const gang = getGangData(db, interaction.guildId);

    if (sub === "info") {
      return interaction.reply({ embeds: [makeEmbed("Shoreline Mafia | River City", "**Origin:** Los Angeles, California\n**Setting:** Emergency Response: Liberty County roleplay\n**Style:** West Coast crew RP\n**Colors:** Black, midnight blue, silver\n**Home turf:** " + gang.territory + "\n\nA fictional crew focused on loyalty, character stories, car meets, and organized roleplay.")] });
    }

    if (sub === "ranks") {
      return interaction.reply({ embeds: [makeEmbed("Crew RP Rank Ladder", RANKS.map((rank, i) => (i + 1) + ". **" + rank + "**").join("\n"))] });
    }

    if (sub === "rules") {
      return interaction.reply({ embeds: [makeEmbed("Shoreline Mafia RP Rules", "1. Keep all gang activity fictional and in-game.\n2. Follow ER:LC and Discord server rules.\n3. No random killing, harassment, or force-RP.\n4. Respect other players and staff.\n5. Keep disagreements in character separate from real life.\n6. No real-world threats or criminal planning.\n7. Use designated RP channels and scenes.\n8. Leadership decisions must stay fair and respectful.\n9. Don't impersonate real people or groups to harass anyone.\n10. Have fun and keep the story believable.")] });
    }

    if (sub === "roster") {
      const entries = Object.entries(gang.roster);
      const body = entries.length ? entries.map(([id, rank]) => "<@" + id + "> — **" + rank + "**").join("\n") : "No crew members recorded yet. Use /gang recruit to add an RP member.";
      return interaction.reply({ embeds: [makeEmbed("Shoreline Mafia RP Roster", body)] });
    }

    if (sub === "recruit") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageRoles)) return interaction.reply({ content: "You need Manage Roles permission to record recruits.", ephemeral: true });
      const member = interaction.options.getUser("member", true);
      gang.roster[member.id] = "Prospect";
      saveData();
      return interaction.reply({ embeds: [makeEmbed("RP Recruit Added", member.toString() + " has been added to the fictional crew roster as **Prospect**.")] });
    }

    if (sub === "rank") {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageRoles)) return interaction.reply({ content: "You need Manage Roles permission to change RP ranks.", ephemeral: true });
      const member = interaction.options.getUser("member", true);
      const rank = interaction.options.getString("rank", true);
      if (!gang.roster[member.id]) return interaction.reply({ content: "That member isn't on the RP roster yet. Use /gang recruit first.", ephemeral: true });
      gang.roster[member.id] = rank;
      saveData();
      return interaction.reply({ embeds: [makeEmbed("RP Rank Updated", member.toString() + " is now recorded as **" + rank + "**.")] });
    }

    if (sub === "territory") {
      const location = interaction.options.getString("location");
      if (location) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: "You need Manage Server permission to update the RP home turf.", ephemeral: true });
        gang.territory = location;
        saveData();
      }
      return interaction.reply({ embeds: [makeEmbed("Fictional ER:LC RP Turf", "**Current home turf:** " + gang.territory + "\n\nThis is a roleplay setting only. Respect other crews' scenes and server rules.")] });
    }

    if (sub === "activity") {
      const details = interaction.options.getString("details", true);
      gang.activity.unshift({ by: interaction.user.id, details, at: Date.now() });
      gang.activity = gang.activity.slice(0, 20);
      saveData();
      return interaction.reply({ embeds: [makeEmbed("Crew RP Activity Logged", "**Recorded by:** " + interaction.user.toString() + "\n**Event:** " + details)] });
    }
  }
};
