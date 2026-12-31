const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const BRAND = "Shoreline District • ER:LC Roleplay";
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
    .setDescription("Show available Shoreline District bot commands.")
    .addSubcommand(s => s.setName("commands").setDescription("List bot features."))
    .addSubcommand(s => s.setName("rules").setDescription("Display the RP conduct rules."))
    .addSubcommand(s => s.setName("training").setDescription("Show basic ER:LC ER:LC roleplay training guidance."))
    .addSubcommand(s => s.setName("divisions").setDescription("Show optional department information."))
    .addSubcommand(s => s.setName("duty").setDescription("Show duty log command guidance."))
    .addSubcommand(s => s.setName("reports").setDescription("Explain how to submit a private staff report.")),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const pages = {
      commands: "**/department list** — view departments\n**/department create** — create a department\n**/department add/remove** — manage department rosters\n**/department rank** — update a member's rank\n**/moderation warn/timeout/kick/ban** — moderation tools\n**/moderation history** — review moderation records\n**/session start/end/status** — manage roleplay sessions\n**/ticket panel/claim/close** — support ticket tools\n**/rp announce/report/loa/userinfo/duty** — community utilities\n**/embed** — post a custom embed",
      rules: "1. Keep all roleplay within ER:LC and the server rules.\n2. Follow Roblox, ER:LC, and Discord rules.\n3. No random killing, harassment, or force-RP.\n4. Respect other players and server staff.\n5. Keep in-character conflict separate from real life.\n6. No real-world threats or criminal planning.\n7. Use the designated RP channels and agreed scenes.\n8. Do not impersonate real people to harass them.\n9. Leadership must be fair and avoid abuse of power.\n10. Keep scenes fun, consensual, and appropriate for the server.",
      training: "Before a scene: check the server rules, confirm the scene with other players, and stay in character.\nDuring a scene: communicate clearly, avoid force-RP, respect staff instructions, and keep activity within ER:LC mechanics.\nAfter a scene: resolve disputes calmly and report rule concerns privately to staff.\nAll roleplay must remain fictional and within ER:LC.",
      divisions: "**Leadership** — organizes scenes and schedules.\n**RP Members** — participate in department operations.\n**Recruitment** — welcomes new players and explains rules.\n**Events** — coordinates car meets, photo sessions, and story events.\nThese are fictional RP responsibilities, not real-world organizations.",
      duty: "Use **/rp duty action:start** to clock in, **/rp duty action:end** to clock out, and **/rp duty action:list** to view active sessions. Duty records are stored by this bot.",
      reports: "Use **/rp report details:** to privately submit a roleplay concern to the server's #staff-reports channel. If that channel does not exist or the bot cannot access it, contact a server moderator directly."
    };
    return interaction.reply({ embeds: [embed("Shoreline District Help • " + sub, pages[sub] || pages.commands)], ephemeral: sub === "reports" });
  }
};
