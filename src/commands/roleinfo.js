const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("roleinfo").setDescription("View information about a server role.").addRoleOption(o=>o.setName("role").setDescription("Role to inspect").setRequired(true)),
 async execute(interaction, client, db, saveData) {
 const r=interaction.options.getRole("role",true); return interaction.reply({embeds:[new EmbedBuilder().setColor(r.color||BLUE).setTitle(r.name).addFields({name:"Members",value:String(r.members.size),inline:true},{name:"Position",value:String(r.position),inline:true},{name:"Mentionable",value:r.mentionable?"Yes":"No",inline:true})]});
 }
};
