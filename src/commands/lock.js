const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("lock").setDescription("Lock this channel for @everyone."),
 async execute(i) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) return i.reply({content:"You need **Manage Channels** permission.",ephemeral:true});
  await i.channel.permissionOverwrites.edit(i.guild.roles.everyone,{SendMessages:false,AddReactions:false},{reason:`Channel locked by ${i.user.tag}`});
  return i.reply({content:"🔒 Channel locked for @everyone.",ephemeral:true});
 }
};