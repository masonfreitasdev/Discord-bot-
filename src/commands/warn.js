const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data:new SlashCommandBuilder().setName("warn").setDescription("Issue and record a staff warning.")
  .addUserOption(o=>o.setName("user").setDescription("Member to warn").setRequired(true))
  .addStringOption(o=>o.setName("reason").setDescription("Warning reason").setRequired(true).setMaxLength(500)),
 async execute(i,client,db,saveData) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) return i.reply({content:"You need **Moderate Members** permission.",ephemeral:true});
  const user=i.options.getUser("user",true), reason=i.options.getString("reason",true);
  if(user.bot) return i.reply({content:"Warnings are intended for server members, not bots.",ephemeral:true});
  const key=`${i.guild.id}:${user.id}`;
  db.warnings ||= {};
  db.warnings[key] ||= [];
  const entry={reason,moderator:i.user.tag,moderatorId:i.user.id,at:new Date().toISOString()};
  db.warnings[key].push(entry); saveData();
  await user.send(`You received a warning in **${i.guild.name}**.\nReason: ${reason}`).catch(()=>null);
  return i.reply({content:`⚠️ Warned **${user.tag}**. Total recorded warnings: ${db.warnings[key].length}.\nReason: ${reason}`,ephemeral:true});
 }
};