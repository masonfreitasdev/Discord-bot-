const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
function log(db,gid,item){db.moderation ||= {};db.moderation[gid] ||= [];db.moderation[gid].unshift(item);db.moderation[gid]=db.moderation[gid].slice(0,250);}
module.exports={
 data:new SlashCommandBuilder().setName("moderation").setDescription("Shoreline District moderation tools.")
 .addSubcommand(s=>s.setName("warn").setDescription("Issue a formal warning.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName("timeout").setDescription("Timeout a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("1–10080 minutes").setRequired(true).setMinValue(1).setMaxValue(10080)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName("kick").setDescription("Kick a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName("ban").setDescription("Ban a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName("history").setDescription("View recent moderation records.").addUserOption(o=>o.setName("member").setDescription("Optional member"))),
 async execute(i,client,db,saveData){
  const sub=i.options.getSubcommand(),user=i.options.getUser("member");
  if(sub==="history"){if(!i.memberPermissions.has(PermissionFlagsBits.ModerateMembers))return i.reply({content:"Moderate Members permission required.",ephemeral:true});const rows=(db.moderation?.[i.guildId]||[]).filter(x=>!user||x.targetId===user.id).slice(0,10);return i.reply({embeds:[new EmbedBuilder().setColor(0x17365D).setTitle("SHORELINE DISTRICT | MODERATION HISTORY").setDescription(rows.length?rows.map(x=>`**${x.action}** • <@${x.targetId}>\nBy <@${x.moderatorId}> • ${x.reason}\n<t:${Math.floor(x.at/1000)}:R>`).join("\n\n"):"No records found.")],ephemeral:true});}
  const permission=sub==="ban"?PermissionFlagsBits.BanMembers:sub==="kick"?PermissionFlagsBits.KickMembers:PermissionFlagsBits.ModerateMembers;
  if(!i.memberPermissions.has(permission))return i.reply({content:"You do not have permission to perform this action.",ephemeral:true});
  if(user.id===i.user.id)return i.reply({content:"You cannot moderate yourself.",ephemeral:true});
  const reason=i.options.getString("reason",true),target=await i.guild.members.fetch(user.id).catch(()=>null);
  if(!target)return i.reply({content:"Member not found in this server.",ephemeral:true});
  if(!target.manageable)return i.reply({content:"Bot role hierarchy does not allow this action.",ephemeral:true});
  if(sub==="warn")await user.send(`You have received a warning in **${i.guild.name}**. Reason: ${reason}`).catch(()=>{});
  if(sub==="timeout")await target.timeout(i.options.getInteger("minutes",true)*60000,reason);
  if(sub==="kick")await target.kick(reason);
  if(sub==="ban")await target.ban({reason});
  log(db,i.guildId,{action:sub.toUpperCase(),targetId:user.id,moderatorId:i.user.id,reason,at:Date.now()});saveData();
  return i.reply({embeds:[new EmbedBuilder().setColor(0x17365D).setTitle("Moderation action recorded").setDescription(`**Action:** ${sub.toUpperCase()}\n**Member:** ${user}\n**Moderator:** ${i.user}\n**Reason:** ${reason}`)] ,ephemeral:true});
 }
};