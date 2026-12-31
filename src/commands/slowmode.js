const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("slowmode").setDescription("Set this channel's slowmode.").addIntegerOption(o=>o.setName("seconds").setDescription("Seconds (0-21600)").setRequired(true).setMinValue(0).setMaxValue(21600)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({content:"Manage Channels permission required.",ephemeral:true}); const n=interaction.options.getInteger("seconds",true); await interaction.channel.setRateLimitPerUser(n); return interaction.reply({content:"Slowmode set to "+n+" seconds.",ephemeral:true});
 }
};
