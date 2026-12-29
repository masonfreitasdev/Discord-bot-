const preset = require("./presets/mpd-preset.json");
const {
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

const COMMAND_ROLES = [
  "Chief of Police", "Assistant Chief", "Major", "Captain", "Lieutenant"
];
const SWORN_ROLES = [
  ...COMMAND_ROLES, "Sergeant", "Corporal", "Senior Officer",
  "Police Officer", "Probationary Officer", "Recruit"
];

function accessRoleNames(access) {
  const groups = {
    public: [],
    command: COMMAND_ROLES,
    sworn: SWORN_ROLES,
    swat: [...COMMAND_ROLES, "SWAT Commander", "SWAT Supervisor", "SWAT Operator", "SWAT Trainee"],
    k9: [...COMMAND_ROLES, "K-9 Supervisor", "K-9 Handler", "K-9 Trainee"],
    detectives: [...COMMAND_ROLES, "Detective Commander", "Detective Supervisor", "Senior Detective", "Detective", "Detective Trainee"],
    fto: [...COMMAND_ROLES, "FTO Supervisor", "Field Training Officer (FTO)", "FTO Candidate", "Trainee", "Recruit"],
    ia: ["Chief of Police", "Assistant Chief", "Major", "IA Director", "IA Investigator"],
    recruitment: [...COMMAND_ROLES, "Recruitment Director", "Recruiter"],
    dispatch: [...COMMAND_ROLES, "Dispatch Supervisor", "Dispatcher"],
    traffic: [...COMMAND_ROLES, "Traffic Supervisor", "Traffic Officer"]
  };
  return groups[access] || [];
}

function makeOverwrites(guild, access) {
  const overwrites = [];
  const everyoneCanView = access === "public";
  overwrites.push({
    id: guild.roles.everyone.id,
    deny: everyoneCanView ? [] : [PermissionFlagsBits.ViewChannel],
    allow: everyoneCanView
      ? [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages]
      : []
  });

  const names = new Set([
    ...accessRoleNames(access),
    ...preset.protectedRoles
  ]);
  for (const name of names) {
    const role = guild.roles.cache.find(r => r.name === name);
    if (!role) continue;
    overwrites.push({
      id: role.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages
      ]
    });
  }
  return overwrites;
}

async function scanGuild(guild) {
  await Promise.all([guild.roles.fetch(), guild.channels.fetch()]);
  const existingRoleNames = new Set(guild.roles.cache.map(role => role.name));
  const existingChannelNames = new Set(guild.channels.cache.map(channel => channel.name));
  const existingCategoryNames = new Set(
    guild.channels.cache.filter(channel => channel.type === ChannelType.GuildCategory).map(channel => channel.name)
  );
  const missingRoles = preset.roles.filter(role => !existingRoleNames.has(role.name));
  const missingCategories = preset.categories.filter(category => !existingCategoryNames.has(category.name));
  const missingChannels = preset.categories.flatMap(category =>
    category.channels
      .filter(name => !existingChannelNames.has(name))
      .map(name => ({ name, category: category.name }))
  );
  return { missingRoles, missingCategories, missingChannels };
}

async function handleMpdPreset(interaction) {
  if (!interaction.inGuild()) {
    return interaction.reply({ content: "This command can only be used inside a server.", ephemeral: true });
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: "Only a server Administrator can run the MPD preset installer.", ephemeral: true });
  }

  const action = interaction.options.getString("action");
  const guild = interaction.guild;
  const botMember = guild.members.me;
  if (!botMember?.permissions.has(PermissionFlagsBits.ManageRoles) ||
      !botMember?.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return interaction.reply({
      content: "I need Manage Roles and Manage Channels permissions before I can install the preset.",
      ephemeral: true
    });
  }

  const plan = await scanGuild(guild);
  if (action === "preview") {
    const totalChannels = preset.categories.reduce((sum, category) => sum + category.channels.length, 0);
    return interaction.reply({
      content: [
        "**🚔 MPD PRESET — INSTALL PREVIEW**",
        `Roles to create: **${plan.missingRoles.length}** of ${preset.roles.length}`,
        `Categories to create: **${plan.missingCategories.length}** of ${preset.categories.length}`,
        `Channels to create: **${plan.missingChannels.length}** of ${totalChannels}`,
        "",
        `Protected roles: ${preset.protectedRoles.map(name => `**${name}**`).join(", ")}`,
        "",
        "**Safety:** Existing roles, channels, categories, messages, and member assignments will not be deleted. Existing roles will not be recolored or modified. Only missing preset items will be created.",
        "",
        "When you are ready, run `/mpd-preset action:install` to create the missing items."
      ].join("\n"),
      ephemeral: true
    });
  }

  await interaction.deferReply({ ephemeral: true });
  let rolesCreated = 0;
  let categoriesCreated = 0;
  let channelsCreated = 0;

  // Create roles in reverse so the first rank in the preset sits highest among newly created roles.
  for (const roleData of [...preset.roles].reverse()) {
    if (guild.roles.cache.some(role => role.name === roleData.name)) continue;
    await guild.roles.create({
      name: roleData.name,
      color: roleData.color,
      mentionable: false,
      hoist: false,
      reason: "Install MPD server preset"
    });
    rolesCreated++;
  }

  await guild.roles.fetch();
  for (const categoryData of preset.categories) {
    let category = guild.channels.cache.find(
      channel => channel.type === ChannelType.GuildCategory && channel.name === categoryData.name
    );
    if (!category) {
      category = await guild.channels.create({
        name: categoryData.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: makeOverwrites(guild, categoryData.access),
        reason: "Install MPD server preset"
      });
      categoriesCreated++;
    }

    for (const channelName of categoryData.channels) {
      const exists = guild.channels.cache.some(channel => channel.name === channelName);
      if (exists) continue;
      await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: makeOverwrites(guild, categoryData.access),
        reason: "Install MPD server preset"
      });
      channelsCreated++;
    }
  }

  return interaction.editReply({
    content: [
      "**✅ MPD PRESET INSTALLED**",
      `Roles created: **${rolesCreated}**`,
      `Categories created: **${categoriesCreated}**`,
      `Channels created: **${channelsCreated}**`,
      "",
      "Protected roles were left untouched. Existing server content was preserved.",
      "Review the Discord role order and test access with a non-administrator account before opening the server."
    ].join("\n")
  });
}

function registerMpdPreset(client) {
  client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand() || interaction.commandName !== "mpd-preset") return;
    try {
      await handleMpdPreset(interaction);
    } catch (error) {
      console.error("MPD preset error:", error);
      const message = "The MPD preset could not be completed. Check the bot's role hierarchy and Manage Roles / Manage Channels permissions.";
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
      } else {
        await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
      }
    }
  });
}

module.exports = { registerMpdPreset };
