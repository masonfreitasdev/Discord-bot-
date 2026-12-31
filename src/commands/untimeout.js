const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("untimeout").setDescription("Remove a member's timeout.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)),
 async execute(interaction, client, db, saveData) {
 if(!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"Moderate Members permission required.",ephemeral:true}); const m=interaction.options.getMember("member"); if(!m||!m.moderatable) return interaction.reply({content:"That member cannot be modified.",ephemeral:true}); await m.timeout(null,"Timeout removed"); return interaction.reply("Timeout removed for "+m.user.tag+".");
 }
};
