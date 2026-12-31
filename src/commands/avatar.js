const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE = 0x102A43;
module.exports = {
 data: new SlashCommandBuilder().setName("avatar").setDescription("Display a member's avatar.").addUserOption(o=>o.setName("member").setDescription("Member to view")),
 async execute(interaction, client, db, saveData) {
 const u=interaction.options.getUser("member")||interaction.user; return interaction.reply({embeds:[new EmbedBuilder().setColor(BLUE).setTitle(u.tag+" avatar").setImage(u.displayAvatarURL({size:1024}))]});
 }
};
