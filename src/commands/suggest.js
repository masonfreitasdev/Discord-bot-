const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("suggest").setDescription("Submit a suggestion to staff.").addStringOption(o=>o.setName("suggestion").setDescription("Your suggestion").setRequired(true).setMaxLength(1500)),
 async execute(interaction, client, db, saveData) {
 const s=interaction.options.getString("suggestion",true); const ch=interaction.guild.channels.cache.find(c=>c.name==="suggestions"&&c.isTextBased()); if(!ch) return interaction.reply({content:"No #suggestions channel was found. Contact staff.",ephemeral:true}); await ch.send({embeds:[new EmbedBuilder().setColor(BLUE).setTitle("New suggestion").setDescription(s).setFooter({text:"Submitted by "+interaction.user.tag})]}); return interaction.reply({content:"Your suggestion was sent.",ephemeral:true});
 }
};
