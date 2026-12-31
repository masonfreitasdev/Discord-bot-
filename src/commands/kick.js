const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("kick").setDescription("Kick a member from the server.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.KickMembers)) return interaction.reply({content:"Kick Members permission required.",ephemeral:true}); const m=interaction.options.getMember("member"); const reason=interaction.options.getString("reason")||"No reason provided"; if(!m||!m.kickable||m.id===interaction.user.id) return interaction.reply({content:"That member cannot be kicked by you.",ephemeral:true}); await m.kick(reason); return interaction.reply("Kicked "+m.user.tag+". Reason: "+reason);
 }
};
