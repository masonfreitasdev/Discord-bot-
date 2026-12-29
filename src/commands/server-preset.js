const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("server-preset")
    .setDescription("Apply a South Florida Roleplay server layout preset.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(option =>
      option
        .setName("preset")
        .setDescription("Choose the server layout to create")
        .setRequired(true)
        .addChoices(
          { name: "South Florida RP", value: "south-florida-rp" },
          { name: "Police Department", value: "police-department" },
          { name: "Community & Support", value: "community-support" }
        )
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: "This command can only be used in a server.",
        ephemeral: true
      });
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: "Only server administrators can apply a server preset.",
        ephemeral: true
      });
    }

    const preset = interaction.options.getString("preset", true);
    const guild = interaction.guild;

    const layouts = {
      "south-florida-rp": {
        categories: [
          { name: "📌 START HERE", channels: [
            ["welcome", ChannelType.GuildText],
            ["server-rules", ChannelType.GuildText],
            ["announcements", ChannelType.GuildText],
            ["server-info", ChannelType.GuildText]
          ]},
          { name: "🌴 COMMUNITY", channels: [
            ["general-chat", ChannelType.GuildText],
            ["media", ChannelType.GuildText],
            ["suggestions", ChannelType.GuildText],
            ["community-events", ChannelType.GuildText],
            ["General Voice", ChannelType.GuildVoice]
          ]},
          { name: "🚔 SOUTH FLORIDA RP", channels: [
            ["roleplay-chat", ChannelType.GuildText],
            ["roleplay-announcements", ChannelType.GuildText],
            ["roleplay-media", ChannelType.GuildText],
            ["rp-questions", ChannelType.GuildText],
            ["Roleplay Voice", ChannelType.GuildVoice]
          ]},
          { name: "🛡️ DEPARTMENT", channels: [
            ["department-announcements", ChannelType.GuildText],
            ["department-chat", ChannelType.GuildText],
            ["department-roster", ChannelType.GuildText],
            ["department-training", ChannelType.GuildText],
            ["department-voice", ChannelType.GuildVoice]
          ]},
          { name: "🎫 SUPPORT", channels: [
            ["open-a-ticket", ChannelType.GuildText],
            ["reports-and-appeals", ChannelType.GuildText]
          ]},
          { name: "🔒 STAFF ONLY", private: true, channels: [
            ["staff-chat", ChannelType.GuildText],
            ["staff-logs", ChannelType.GuildText],
            ["staff-meetings", ChannelType.GuildVoice]
          ]}
        ]
      },
      "police-department": {
        categories: [
          { name: "🚔 DEPARTMENT INFORMATION", channels: [
            ["department-announcements", ChannelType.GuildText],
            ["department-rules", ChannelType.GuildText],
            ["department-roster", ChannelType.GuildText],
            ["department-questions", ChannelType.GuildText]
          ]},
          { name: "📋 OPERATIONS", channels: [
            ["duty-status", ChannelType.GuildText],
            ["training-information", ChannelType.GuildText],
            ["operation-briefings", ChannelType.GuildText],
            ["department-reports", ChannelType.GuildText],
            ["department-voice", ChannelType.GuildVoice]
          ]},
          { name: "📝 APPLICATIONS", channels: [
            ["apply-here", ChannelType.GuildText],
            ["application-status", ChannelType.GuildText]
          ]},
          { name: "🔒 COMMAND STAFF", private: true, channels: [
            ["command-chat", ChannelType.GuildText],
            ["command-logs", ChannelType.GuildText],
            ["command-voice", ChannelType.GuildVoice]
          ]}
        ]
      },
      "community-support": {
        categories: [
          { name: "👋 WELCOME", channels: [
            ["welcome", ChannelType.GuildText],
            ["rules", ChannelType.GuildText],
            ["announcements", ChannelType.GuildText]
          ]},
          { name: "💬 COMMUNITY", channels: [
            ["general", ChannelType.GuildText],
            ["introductions", ChannelType.GuildText],
            ["suggestions", ChannelType.GuildText],
            ["media", ChannelType.GuildText],
            ["Community Voice", ChannelType.GuildVoice]
          ]},
          { name: "🎫 HELP CENTER", channels: [
            ["support", ChannelType.GuildText],
            ["member-reports", ChannelType.GuildText],
            ["appeals", ChannelType.GuildText]
          ]},
          { name: "🔐 STAFF", private: true, channels: [
            ["staff-chat", ChannelType.GuildText],
            ["staff-logs", ChannelType.GuildText],
            ["staff-voice", ChannelType.GuildVoice]
          ]}
        ]
      }
    };

    const selected = layouts[preset];
    if (!selected) {
      return interaction.reply({
        content: "Unknown preset.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const everyone = guild.roles.everyone;
      const botMember = guild.members.me;

      if (!botMember?.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return interaction.editReply(
          "I need the Manage Channels permission to create the preset."
        );
      }

      const created = [];
      for (const categorySpec of selected.categories) {
        const overwrites = categorySpec.private
          ? [
              {
                id: everyone.id,
                deny: [PermissionFlagsBits.ViewChannel]
              },
              {
                id: botMember.id,
                allow: [
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.ManageChannels
                ]
              }
            ]
          : [];

        const category = await guild.channels.create({
          name: categorySpec.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: overwrites,
          reason: "Server preset setup"
        });

        created.push(category.name);

        for (const [name, type] of categorySpec.channels) {
          await guild.channels.create({
            name,
            type,
            parent: category.id,
            reason: "Server preset setup"
          });
        }
      }

      const embed = new EmbedBuilder()
        .setColor(0x10243A)
        .setTitle("Server Preset Applied")
        .setDescription(
          "Created the selected category and channel layout.\n\n" +
          "**Preset:** " + preset + "\n" +
          "**Categories created:** " + created.length + "\n\n" +
          "This command only creates channels and categories. It does not delete existing channels, assign department roles, configure ticket panels, or register slash commands."
        )
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("Server preset creation failed:", error);
      return interaction.editReply(
        "Preset creation stopped due to an error. Some categories or channels may already have been created. Check the bot's Manage Channels permission and server channel limit, then review the console."
      );
    }
  }
};
