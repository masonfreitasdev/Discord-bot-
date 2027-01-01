const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

// Shoreline District channel configuration supplied by the server owner.
const CHANNELS = {
  tickets: "1588199621199528007",
  sessions: "1588199432560709783",
  departments: "1588219084674437354"
};

function channelMention(guild, id) {
  const channel = guild.channels.cache.get(id);
  return channel ? `<#${id}>` : `< #${id} > (channel unavailable to bot)`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("serverpanel")
    .setDescription("Post the Shoreline District server navigation panel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    if (!interaction.guild) {
      return interaction.reply({ content: "This command can only be used in a server.", ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setColor(0x172B43)
      .setTitle("SHORELINE DISTRICT")
      .setDescription([
        "━━━━━━━━━━━━━━━━━━━━━━━━",
        "**SERVER NAVIGATION & OPERATIONS**",
        "Use the directory below to access the main areas of Shoreline District.",
        "",
        "A clear channel directory for community support, roleplay sessions, and department operations."
      ].join("\\n"))
      .addFields(
        {
          name: "🎫 TICKETS & SUPPORT",
          value: [
            `**Ticket Center:** ${channelMention(interaction.guild, CHANNELS.tickets)}`,
            "Open a support request, submit a concern, or contact the staff team."
          ].join("\\n"),
          inline: true
        },
        {
          name: "🗓️ ROLEPLAY SESSIONS",
          value: [
            `**Session Channel:** ${channelMention(interaction.guild, CHANNELS.sessions)}`,
            "View session announcements, schedules, and hosting information."
          ].join("\\n"),
          inline: true
        },
        {
          name: "🏛️ DEPARTMENTS",
          value: [
            `**Department Directory:** ${channelMention(interaction.guild, CHANNELS.departments)}`,
            "Find department information, leadership updates, and operational resources."
          ].join("\\n"),
          inline: false
        },
        {
          name: "🌐 COMMAND DASHBOARD",
          value: "[Open the Shoreline District Dashboard](https://masonfreitasdev.github.io/shoreline-district-dashboard/)",
          inline: false
        }
      )
      .setFooter({ text: "Shoreline District • Official Server Directory" })
      .setTimestamp();

    return interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
  }
};
