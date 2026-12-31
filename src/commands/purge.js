const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("purge").setDescription("Delete a number of recent messages.").addIntegerOption(o=>o.setName("amount").setDescription("Number of messages (1-100)").setRequired(true).setMinValue(1).setMaxValue(100)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({content:"Manage Messages permission required.",ephemeral:true}); const n=interaction.options.getInteger("amount",true); const deleted=await interaction.channel.bulkDelete(n,true); return interaction.reply({content:"Deleted "+deleted.size+" message(s). Messages older than 14 days cannot be bulk-deleted.",ephemeral:true});
 }
};
