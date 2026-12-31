const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const BRAND = "Shoreline District • ER:LC RP";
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
    .setDescription("Show available Shoreline District RP bot commands.")
    .addSubcommand(s => s.setName("commands").setDescription("List bot features."))
    .addSubcommand(s => s.setName("rules").setDescription("Display the RP conduct rules."))
    .addSubcommand(s => s.setName("training").setDescription("Show basic ER:LC department training guidance."))
    .addSubcommand(s => s.setName("divisions").setDescription("Show optional department divisions."))
    .addSubcommand(s => s.setName("duty").setDescription("Show duty log command guidance."))
    .addSubcommand(s => s.setName("reports").setDescription("Explain how to submit a private staff report.")),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const pages = {
      commands: "**/ticket panel** — publish the private support panel\\n**/ticket close** — close a ticket\\n**/ticket claim** — claim a ticket as staff\\n**/ticket add** and **/ticket remove** — manage ticket access\\n**/help rules, training, divisions, duty, reports** — server guidance",
