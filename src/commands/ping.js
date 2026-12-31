const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("ping").setDescription("Check bot latency."),
 async execute(interaction, client, db, saveData) {
 return interaction.reply({content:"Pong! API latency: "+interaction.client.ws.ping+"ms.",ephemeral:true});
 }
};
