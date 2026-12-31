const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("memberinfo").setDescription("View a member's account and server details.").addUserOption(o=>o.setName("member").setDescription("Member to view")),
 async execute(interaction, client, db, saveData) {
 const u=interaction.options.getUser("member")||interaction.user; const m=await interaction.guild.members.fetch(u.id).catch(()=>null); return interaction.reply({embeds:[new EmbedBuilder().setColor(BLUE).setTitle("Member information").setThumbnail(u.displayAvatarURL()).setDescription("**User:** "+u.tag+"\n**Created:** <t:"+Math.floor(u.createdTimestamp/1000)+":R>\n**Joined:** "+(m&&m.joinedTimestamp?"<t:"+Math.floor(m.joinedTimestamp/1000)+":R>":"Unavailable")+"\n**Top role:** "+(m?.roles?.highest?.name||"None"))]});
 }
};
