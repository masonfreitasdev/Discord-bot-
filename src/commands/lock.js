const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("lock").setDescription("Lock this channel for @everyone."),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({content:"Manage Channels permission required.",ephemeral:true}); await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone,{SendMessages:false}); return interaction.reply("🔒 Channel locked.");
 }
};
