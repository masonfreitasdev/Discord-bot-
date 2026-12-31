const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const BRAND = "Shoreline District • ER:LC RP";
const BLUE = 0x102A43;
module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show Shoreline District bot command guidance.")
    .addSubcommand(s => s.setName("commands").setDescription("List available commands."))
    .addSubcommand(s => s.setName("rules").setDescription("Show community conduct guidance."))
    .addSubcommand(s => s.setName("training").setDescription("Show basic ER:LC training guidance."))
    .addSubcommand(s => s.setName("duty").setDescription("Explain duty logging."))
    .addSubcommand(s => s.setName("reports").setDescription("Explain private staff reports.")),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const pages = {
      commands: "**Moderation:** /purge, /slowmode, /lock, /unlock, /timeout, /untimeout, /kick, /ban, /unban, /warn, /warnings, /clearwarnings, /nick, /roleadd, /roleremove\n\n**Community:** /poll, /suggest, /bugreport, /announce, /say, /embed\n\n**Information:** /ping, /serverinfo, /memberinfo, /avatar, /roleinfo\n\n**ER:LC utilities:** /rp announce, /rp report, /rp loa, /rp userinfo, /rp duty\n\n**Support:** /ticket panel, /ticket close, /ticket claim, /ticket add, /ticket remove",
      rules: "Keep roleplay respectful and realistic. Follow Discord Terms of Service, Roblox rules, and staff instructions. Do not spam, harass, exploit, or misuse support channels.",
      training: "Follow your department's current training guide and trainer instructions. All scenarios must remain within ER:LC and platform rules.",
      duty: "Use /rp duty with Start, End, or List active to track your server duty sessions.",
      reports: "Use /rp report to send a private concern to staff. Use /bugreport for technical issues."
    };
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(BLUE).setTitle("Shoreline District | Help").setDescription(pages[sub] || pages.commands).setFooter({ text: BRAND })], ephemeral: true });
  }
};
