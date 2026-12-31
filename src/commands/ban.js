const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("ban").setDescription("Ban a member from the server.")
  .addUserOption(o=>o.setName("user").setDescription("Member to ban").setRequired(true))
  .addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
 async execute(i) {
  if (!i.memberPermissions?.has(PermissionFlagsBits.BanMembers)) return i.reply({content:"You need **Ban Members** permission.",ephemeral:true});
  const user=i.options.getUser("user",true), reason=i.options.getString("reason")||"No reason provided";
  if(user.id===i.user.id) return i.reply({content:"You can't ban yourself.",ephemeral:true});
  if(user.id===i.client.user.id) return i.reply({content:"I can't ban myself.",ephemeral:true});
  const member=await i.guild.members.fetch(user.id).catch(()=>null);
  if(member && !member.bannable) return i.reply({content:"I can't ban this member. Check my role position and permissions.",ephemeral:true});
  await i.guild.members.ban(user,{reason:`${reason} | Moderator: ${i.user.tag}`});
  return i.reply({content:`🔨 **${user.tag}** was banned.\nReason: ${reason}`,ephemeral:true});
 }
};