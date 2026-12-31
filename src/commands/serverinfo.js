const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("serverinfo").setDescription("View server information."),
 async execute(interaction, client, db, saveData) {
 const g=interaction.guild; return interaction.reply({embeds:[new EmbedBuilder().setColor(BLUE).setTitle(g.name).setThumbnail(g.iconURL()).addFields({name:"Members",value:String(g.memberCount),inline:true},{name:"Created",value:"<t:"+Math.floor(g.createdTimestamp/1000)+":D>",inline:true},{name:"Channels",value:String(g.channels.cache.size),inline:true},{name:"Roles",value:String(g.roles.cache.size),inline:true})]});
 }
};
