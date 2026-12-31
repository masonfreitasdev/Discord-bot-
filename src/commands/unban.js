const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("unban").setDescription("Unban a user by ID.").addStringOption(o=>o.setName("user_id").setDescription("Discord user ID").setRequired(true)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.BanMembers)) return interaction.reply({content:"Ban Members permission required.",ephemeral:true}); const id=interaction.options.getString("user_id",true); await interaction.guild.members.unban(id); return interaction.reply("User "+id+" has been unbanned.");
 }
};
