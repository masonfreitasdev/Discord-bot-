const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data:new SlashCommandBuilder().setName("warnings").setDescription("View a member's recorded warnings.")
  .addUserOption(o=>o.setName("user").setDescription("Member to check").setRequired(true)),
 async execute(i,client,db) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) return i.reply({content:"You need **Moderate Members** permission.",ephemeral:true});
  const user=i.options.getUser("user",true), entries=db.warnings?.[`${i.guild.id}:${user.id}`]||[];
  if(!entries.length) return i.reply({content:`No recorded warnings for **${user.tag}**.`,ephemeral:true});
  const list=entries.slice(-10).map((w,n)=>`**${Math.max(1,entries.length-9)+n}.** ${w.reason}\nModerator: ${w.moderator} • ${new Date(w.at).toLocaleDateString()}`).join("\n\n");
  return i.reply({content:`⚠️ Warnings for **${user.tag}** — total ${entries.length}\n\n${list}`,ephemeral:true});
 }
};