const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("poll").setDescription("Create a simple yes/no poll.").addStringOption(o=>o.setName("question").setDescription("Poll question").setRequired(true).setMaxLength(500)),
 async execute(interaction, client, db, saveData) {
 const q=interaction.options.getString("question",true); const msg=await interaction.channel.send({embeds:[new EmbedBuilder().setColor(BLUE).setTitle("Community Poll").setDescription(q).setFooter({text:"Vote below"})]}); await msg.react("👍"); await msg.react("👎"); return interaction.reply({content:"Poll posted: "+msg.url,ephemeral:true});
 }
};
