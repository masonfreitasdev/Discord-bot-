const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member for up to 28 days.")
  .addUserOption(o=>o.setName("user").setDescription("Member to timeout").setRequired(true))
  .addIntegerOption(o=>o.setName("minutes").setDescription("Duration in minutes (1-40320)").setRequired(true).setMinValue(1).setMaxValue(40320))
  .addStringOption(o=>o.setName("reason").setDescription("Reason").setMaxLength(500)),
 async execute(i) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) return i.reply({content:"You need **Moderate Members** permission.",ephemeral:true});
  const user=i.options.getUser("user",true), mins=i.options.getInteger("minutes",true), reason=i.options.getString("reason")||"No reason provided";
  if(user.id===i.user.id||user.id===i.client.user.id) return i.reply({content:"You can't timeout yourself or the bot.",ephemeral:true});
  const member=await i.guild.members.fetch(user.id).catch(()=>null);
  if(!member) return i.reply({content:"That member isn't in this server.",ephemeral:true});
  if(!member.moderatable) return i.reply({content:"I can't timeout this member. Check role hierarchy and my permissions.",ephemeral:true});
  await member.timeout(mins*60000,`${reason} | Moderator: ${i.user.tag}`);
  return i.reply({content:`⏳ **${user.tag}** timed out for ${mins} minute(s).\nReason: ${reason}`,ephemeral:true});
 }
};