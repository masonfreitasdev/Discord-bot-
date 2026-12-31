const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data:new SlashCommandBuilder().setName("modlogs").setDescription("View recent moderation records.")
  .addUserOption(o=>o.setName("user").setDescription("Optional member to filter")),
 async execute(i,client,db) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) return i.reply({content:"You need **Moderate Members** permission.",ephemeral:true});
  const target=i.options.getUser("user"), records=(db.modlogs||[]).filter(x=>x.guildId===i.guild.id&&(!target||x.userId===target.id)).slice(-10).reverse();
  if(!records.length) return i.reply({content:"No saved moderation log entries found. Warnings are currently recorded separately.",ephemeral:true});
  const text=records.map(x=>`**${x.action}** — <@! ${x.userId}>\nReason: ${x.reason}\nModerator: ${x.moderator} • ${new Date(x.at).toLocaleString()}`).join("\n\n");
  return i.reply({content:`Recent moderation records:\n\n${text}`,ephemeral:true});
 }
};