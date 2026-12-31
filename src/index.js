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
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// Simple JSON data store; no AI ticket bot or ticket AI module.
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

client.once(Events.ClientReady, readyClient => {
  console.log("------------------------------------");
  console.log("Shoreline District ER:LC Bot ONLINE");
  console.log("Logged in as:", readyClient.user.tag);
  console.log("Bot ID:", readyClient.user.id);
  console.log("Guild count:", readyClient.guilds.cache.size);
  console.log("Loaded slash commands:", client.commands.size);
  console.log("------------------------------------");
  readyClient.user.setActivity("Shoreline District | ER:LC RP");
});

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isButton() || interaction.isStringSelectMenu() || interaction.isModalSubmit()) {
    const ticketCommand = client.commands.get("ticket");
    if (ticketCommand?.handleComponent && (interaction.customId || "").startsWith("sd_ticket:")) {
      try {
        await ticketCommand.handleComponent(interaction, client, db, saveData);
      } catch (error) {
        console.error("Ticket interaction failed:", error);
        const response = { content: "Ticket action failed. Check bot permissions and logs.", ephemeral: true };
        if (interaction.replied || interaction.deferred) await interaction.followUp(response).catch(() => {});
        else await interaction.reply(response).catch(() => {});
      }
    }
    return;
  }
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
