const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("say").setDescription("Post a message as the bot.").addStringOption(o=>o.setName("message").setDescription("Message to post").setRequired(true).setMaxLength(1900)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({content:"Manage Messages permission required.",ephemeral:true}); const t=interaction.options.getString("message",true); await interaction.channel.send({content:t,allowedMentions:{parse:[]}}); return interaction.reply({content:"Message posted.",ephemeral:true});
 }
};
