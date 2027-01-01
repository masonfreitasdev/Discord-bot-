const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

const CHANNEL_MATCHES = {
  tickets: ["tickets", "ticket", "open-a-ticket", "ticket-support"],
  sessions: ["sessions", "session-announcements", "roleplay-sessions", "session-hosting"],
  departments: ["departments", "department-info", "department-directory"],
  announcements: ["announcements", "server-announcements", "news"],
  support: ["support", "help", "general-support"]
};

const DEPARTMENTS = [
  ["Law Enforcement", ["law-enforcement", "police", "leo"]],
  ["Fire & Rescue", ["fire-rescue", "fire-department", "fire"]],
  ["Emergency Medical Services", ["ems", "medical-services", "ems-department"]],
  ["Civilian Operations", ["civilian-operations", "civilian", "civilian-department"]],
  ["Communications", ["communications", "dispatch", "dispatching"]]
];

function findChannel(guild, names) {
  const normalized = names.map(name => name.toLowerCase());
  return guild.channels.cache.find(channel =>
    channel.isTextBased() && normalized.includes(channel.name.toLowerCase())
  );
}

function channelValue(channel) {
  return channel ? `<#${channel.id}>` : "`Not configured`";
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("serverpanel")
    .setDescription("Post the Shoreline District server navigation panel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild) {
      return interaction.reply({ content: "This command can only be used in a server.", ephemeral: true });
    }

    const fields = [
      {
        name: "TICKETS & SUPPORT",
        value: [
          `**Ticket Center:** ${channelValue(findChannel(guild, CHANNEL_MATCHES.tickets))}`,
          `**Support:** ${channelValue(findChannel(guild, CHANNEL_MATCHES.support))}`
        ].join("\n"),
        inline: true
      },
      {
        name: "ROLEPLAY SESSIONS",
        value: [
          `**Sessions:** ${channelValue(findChannel(guild, CHANNEL_MATCHES.sessions))}`,
          "Check the session channel for announcements, schedules, and host information."
        ].join("\n"),
        inline: true
      },
      {
        name: "DEPARTMENT DIRECTORY",
        value: [
          `**Department Hub:** ${channelValue(findChannel(guild, CHANNEL_MATCHES.departments))}`,
          ...DEPARTMENTS.map(([label, names]) => `**${label}:** ${channelValue(findChannel(guild, names))}`)
        ].join("\n"),
        inline: false
      },
      {
        name: "SERVER INFORMATION",
        value: [
          `**Announcements:** ${channelValue(findChannel(guild, CHANNEL_MATCHES.announcements))}`,
          "**Need help?** Open a ticket or contact an available staff member."
        ].join("\n"),
        inline: false
      }
    ];

    const embed = new EmbedBuilder()
      .setColor(0x172B43)
      .setTitle("SHORELINE DISTRICT")
      .setDescription(
        "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "**SERVER NAVIGATION & INFORMATION**\n" +
        "Use the channel links below to find the right place. Department and channel links appear automatically when matching channels exist."
      )
      .addFields(fields)
      .setFooter({ text: "Shoreline District • Official Server Directory" })
      .setTimestamp();

    return interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
  }
};
