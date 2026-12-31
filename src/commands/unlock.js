const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("unlock").setDescription("Unlock this channel for @everyone."),
 async execute(i) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) return i.reply({content:"You need **Manage Channels** permission.",ephemeral:true});
  await i.channel.permissionOverwrites.edit(i.guild.roles.everyone,{SendMessages:null,AddReactions:null},{reason:`Channel unlocked by ${i.user.tag}`});
  return i.reply({content:"🔓 Channel unlocked; @everyone's channel defaults restored.",ephemeral:true});
 }
};