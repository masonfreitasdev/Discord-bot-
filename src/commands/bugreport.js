const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("bugreport").setDescription("Send a bot or server bug report to staff.").addStringOption(o=>o.setName("details").setDescription("Describe the issue").setRequired(true).setMaxLength(1500)),
 async execute(interaction, client, db, saveData) {
 const s=interaction.options.getString("details",true); const ch=interaction.guild.channels.cache.find(c=>c.name==="staff-reports"&&c.isTextBased()); if(!ch) return interaction.reply({content:"No #staff-reports channel was found.",ephemeral:true}); await ch.send({embeds:[new EmbedBuilder().setColor(0xD97706).setTitle("Bug report").setDescription(s).setFooter({text:"Reported by "+interaction.user.tag})]}); return interaction.reply({content:"Bug report sent privately to staff.",ephemeral:true});
 }
};
