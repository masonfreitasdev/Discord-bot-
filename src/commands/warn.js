const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("warn").setDescription("Record a staff warning for a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Warning reason").setRequired(true).setMaxLength(500)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"Moderate Members permission required.",ephemeral:true}); const u=interaction.options.getUser("member",true); const reason=interaction.options.getString("reason",true); db.warnings ||= {}; db.warnings[interaction.guildId] ||= {}; db.warnings[interaction.guildId][u.id] ||= []; db.warnings[interaction.guildId][u.id].push({reason,by:interaction.user.id,at:Date.now()}); saveData(); return interaction.reply({content:"Warning recorded for "+u.tag+".",ephemeral:true});
 }
};
