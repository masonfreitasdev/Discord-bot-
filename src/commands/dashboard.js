const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const DASHBOARD_URL = "https://masonfreitasdev.github.io/shoreline-district-dashboard/";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("dashboard")
    .setDescription("Post the public Shoreline District management dashboard link."),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x172B43)
      .setTitle("SHORELINE DISTRICT")
      .setDescription([
        "━━━━━━━━━━━━━━━━━━━━━━━━",
        "**MANAGEMENT DASHBOARD**",
        "Open the official Shoreline District management portal using the link below.",
        "",
        "Use authorized account access when signing in."
      ].join("\n"))
      .addFields({
        name: "🌐 DASHBOARD",
        value: `[Open the Shoreline District Dashboard](${DASHBOARD_URL})`,
        inline: false
      })
      .setFooter({ text: "Shoreline District • Official Management Portal" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Open Dashboard")
        .setStyle(ButtonStyle.Link)
        .setURL(DASHBOARD_URL)
    );

    return interaction.reply({ embeds: [embed], components: [row], allowedMentions: { parse: [] } });
  }
};
