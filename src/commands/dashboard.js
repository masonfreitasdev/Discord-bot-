const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const DASHBOARD_URL = "https://masonfreitasdev.github.io/shoreline-district-dashboard/";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("dashboard")
    .setDescription("Open the Shoreline District management dashboard."),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x0B1F3A)
      .setTitle("SHORELINE DISTRICT | MANAGEMENT")
      .setDescription("Access the Shoreline District dashboard using the button below.")
      .addFields(
        { name: "Dashboard", value: "[Open the management website](" + DASHBOARD_URL + ")" },
        { name: "Access", value: "Sign in through the dashboard if prompted. Only use authorized account access." }
      )
      .setFooter({ text: "Shoreline District • Management Portal" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Open Dashboard")
        .setStyle(ButtonStyle.Link)
        .setURL(DASHBOARD_URL)
    );

    return interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  }
};
