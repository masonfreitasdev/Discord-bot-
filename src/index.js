require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Events,
  Collection
} = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

const TOKEN = process.env.DISCORD_TOKEN;

if (!TOKEN) {
  console.error("ERROR: DISCORD_TOKEN is missing in BotHosting environment variables.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

client.commands = new Collection();

// Simple JSON data store.
const DATA_FILE = path.join(__dirname, "..", "data.json");

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2));
      return {};
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    console.error("Could not load data.json:", error);
    return {};
  }
}

let db = loadData();

function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error("Could not save data.json:", error);
  }
}

// Load standalone slash-command files from src/commands, if present.
const commandsPath = path.join(__dirname, "commands");

if (fs.existsSync(commandsPath)) {
  for (const file of fs.readdirSync(commandsPath).filter(name => name.endsWith(".js"))) {
    try {
      const command = require(path.join(commandsPath, file));
      if (command.data?.name && typeof command.execute === "function") {
        client.commands.set(command.data.name, command);
        console.log("Loaded command:", command.data.name);
      } else {
        console.warn("Skipping invalid command file:", file);
      }
    } catch (error) {
      console.error("Command load failed:", file, error);
    }
  }
}


// Anti-ping enforcement for the configured protected role.
client.on(Events.MessageCreate, async message => {
  if (!message.guild || message.author.bot) return;
  const protectedRoleId = db.antipingRoles?.[message.guild.id];
  if (!protectedRoleId) return;
  // Let server managers/moderators bypass enforcement.
  if (message.member?.permissions.has("ManageMessages") || message.member?.permissions.has("Administrator")) return;
  const rolePinged = message.mentions.roles.has(protectedRoleId);
  const protectedMemberPinged = message.mentions.members.some(member => member.roles.cache.has(protectedRoleId));
  if (!rolePinged && !protectedMemberPinged) return;
  try {
    await message.delete();
    await message.channel.send({
      content: `🛡️ ${message.author}, pings to members with the protected role are blocked here.`,
      allowedMentions: { users: [message.author.id], parse: [] }
    }).then(msg => setTimeout(() => msg.delete().catch(() => {}), 7000)).catch(() => {});
  } catch (error) {
    console.error("Anti-ping couldn't delete message. Check Manage Messages permission:", error);
  }
});
\nclient.once(Events.ClientReady, readyClient => {
  console.log("------------------------------------");
  console.log("South Florida Roleplay Bot ONLINE");
  console.log("Logged in as:", readyClient.user.tag);
  console.log("Bot ID:", readyClient.user.id);
  console.log("Guild count:", readyClient.guilds.cache.size);
  console.log("Loaded slash commands:", client.commands.size);
  console.log("------------------------------------");
  readyClient.user.setActivity("South Florida Roleplay");
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) {
    return interaction.reply({
      content: "That command is not loaded. Check the bot command files.",
      ephemeral: true
    }).catch(() => {});
  }

  try {
    await command.execute(interaction, client, db, saveData);
  } catch (error) {
    console.error("Slash command failed:", interaction.commandName, error);
    const response = {
      content: "Command failed. Please check the bot console and try again.",
      ephemeral: true
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response).catch(() => {});
    } else {
      await interaction.reply(response).catch(() => {});
    }
  }
});

client.on(Events.Error, error => {
  console.error("Discord client error:", error);
});

process.on("unhandledRejection", error => {
  console.error("Unhandled promise rejection:", error);
});

client.login(TOKEN).catch(error => {
  console.error("Discord login failed:", error);
  process.exit(1);
});
