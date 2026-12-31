const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("kick").setDescription("Kick a member from the server.")
  .addUserOption(o=>o.setName("user").setDescription("Member to kick").setRequired(true))
  .addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
 async execute(i) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.KickMembers)) return i.reply({content:"You need **Kick Members** permission.",ephemeral:true});
  const user=i.options.getUser("user",true), reason=i.options.getString("reason")||"No reason provided";
  if(user.id===i.user.id||user.id===i.client.user.id) return i.reply({content:"You can't kick yourself or the bot.",ephemeral:true});
  const member=await i.guild.members.fetch(user.id).catch(()=>null);
  if(!member) return i.reply({content:"That member isn't in this server.",ephemeral:true});
  if(!member.kickable) return i.reply({content:"I can't kick this member. Check role hierarchy and my permissions.",ephemeral:true});
  await member.kick(`${reason} | Moderator: ${i.user.tag}`);
  return i.reply({content:`👢 **${user.tag}** was kicked.\nReason: ${reason}`,ephemeral:true});
 }
};