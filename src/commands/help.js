const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const BRAND = "Shoreline Mafia • ER:LC RP";
const BLUE = 0x102A43;

function embed(title, description) {
  return new EmbedBuilder()
    .setColor(BLUE)
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: BRAND })
    .setTimestamp();
}

function guildStore(db, guildId) {
  if (!db.guilds) db.guilds = {};
  if (!db.guilds[guildId]) db.guilds[guildId] = { duty: {}, reports: [], loa: [] };
  const store = db.guilds[guildId];
  if (!store.duty) store.duty = {};
  if (!store.reports) store.reports = [];
  if (!store.loa) store.loa = [];
  return store;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show available Shoreline Mafia RP bot commands.")
    .addSubcommand(s => s.setName("commands").setDescription("List bot features."))
    .addSubcommand(s => s.setName("rules").setDescription("Display the RP conduct rules."))
    .addSubcommand(s => s.setName("training").setDescription("Show basic ER:LC crew RP training guidance."))
    .addSubcommand(s => s.setName("divisions").setDescription("Show optional crew RP divisions."))
    .addSubcommand(s => s.setName("duty").setDescription("Show duty log command guidance."))
    .addSubcommand(s => s.setName("reports").setDescription("Explain how to submit a private staff report.")),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const pages = {
      commands: "**/gang info** — crew profile and fictional turf\n**/gang roster** — RP roster\n**/gang ranks** — RP rank ladder\n**/gang recruit** — record a recruit (staff permission)\n**/gang rank** — set RP rank (staff permission)\n**/gang territory** — view or set fictional turf\n**/gang activity** — log a meetup or story event\n**/embed** — post a custom embed (Manage Messages)\n**/help rules, training, divisions, duty, reports** — RP guides",
      rules: "1. Keep all crew stories fictional and in ER:LC.\n2. Follow Roblox, ER:LC, and Discord rules.\n3. No random killing, harassment, or force-RP.\n4. Respect other players and server staff.\n5. Keep in-character conflict separate from real life.\n6. No real-world threats or criminal planning.\n7. Use the designated RP channels and agreed scenes.\n8. Do not impersonate real people to harass them.\n9. Leadership must be fair and avoid abuse of power.\n10. Keep scenes fun, consensual, and appropriate for the server.",
      training: "Before a scene: check the server rules, confirm the scene with other players, and stay in character.\nDuring a scene: communicate clearly, avoid force-RP, respect staff instructions, and keep activity within ER:LC mechanics.\nAfter a scene: resolve disputes calmly and report rule concerns privately to staff.\nAll gang themes are fictional roleplay only.",
      divisions: "**Leadership** — organizes scenes and schedules.\n**RP Members** — participate in crew storylines.\n**Recruitment** — welcomes new players and explains rules.\n**Events** — coordinates car meets, photo sessions, and story events.\nThese are fictional RP responsibilities, not real-world organizations.",
      duty: "Use **/duty start** to clock into RP staff/event duty, **/duty end** to clock out, and **/duty list** to view active sessions. Duty records are stored by this bot.",
      reports: "Use **/report details:** to privately submit a roleplay concern to the server's #staff-reports channel. If that channel does not exist or the bot cannot access it, contact a server moderator directly."
    };
    return interaction.reply({ embeds: [embed("Shoreline Mafia RP Help • " + sub, pages[sub] || pages.commands)], ephemeral: sub === "reports" });
  }
};
