require("dotenv").config();
const { REST, Routes } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

const commandPath = path.join(__dirname, "commands");
const commands = [];

for (const file of fs.readdirSync(commandPath).filter(name => name.endsWith(".js"))) {
  try {
    const command = require(path.join(commandPath, file));
    if (command.data?.name) commands.push(command.data.toJSON());
    else console.warn("Skipping command without slash data:", file);
  } catch (error) {
    console.error("Could not load command for registration:", file, error);
    process.exit(1);
  }
}

if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
  console.error("Set DISCORD_TOKEN and CLIENT_ID in your .env file first.");
  process.exit(1);
}

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);
    await rest.put(route, { body: commands });
    console.log(`Registered ${commands.length} slash commands from src/commands.`);
    console.log("Registered commands:", commands.map(command => "/" + command.name).join(", "));
  } catch (error) {
    console.error("Slash command registration failed:", error);
    process.exitCode = 1;
  }
})();
