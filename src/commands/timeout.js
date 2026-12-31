const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("timeout").setDescription("Temporarily timeout a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Duration in minutes (1-40320)").setRequired(true).setMinValue(1).setMaxValue(40320)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"Moderate Members permission required.",ephemeral:true}); const m=interaction.options.getMember("member"); const mins=interaction.options.getInteger("minutes",true); const reason=interaction.options.getString("reason")||"No reason provided"; if(!m||!m.moderatable||m.id===interaction.user.id) return interaction.reply({content:"That member cannot be timed out by you.",ephemeral:true}); await m.timeout(mins*60000,reason); return interaction.reply({content:"Timed out "+m.user.tag+" for "+mins+" minute(s). Reason: "+reason});
 }
};
