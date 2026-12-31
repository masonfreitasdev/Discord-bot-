const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("warnings").setDescription("View a member's recorded warnings.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)),
 async execute(interaction, client, db, saveData) {
 const u=interaction.options.getUser("member",true); if(!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"Moderate Members permission required.",ephemeral:true}); const a=db.warnings?.[interaction.guildId]?.[u.id]||[]; const body=a.length?a.slice(-10).map((w,i)=>"**"+(i+1)+".** "+w.reason+" — <@"+w.by+"> • <t:"+Math.floor(w.at/1000)+":R>").join("\n"):"No warnings recorded."; return interaction.reply({embeds:[new EmbedBuilder().setColor(BLUE).setTitle("Warnings: "+u.tag).setDescription(body)],ephemeral:true});
 }
};
