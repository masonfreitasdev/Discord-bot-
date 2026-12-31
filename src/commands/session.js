const { SlashCommandBuilder,EmbedBuilder,PermissionFlagsBits }=require("discord.js");
module.exports={
 data:new SlashCommandBuilder().setName("session").setDescription("Manage Shoreline District roleplay sessions.")
 .addSubcommand(s=>s.setName("start").setDescription("Start a roleplay session.").addStringOption(o=>o.setName("details").setDescription("Session information").setMaxLength(500)))
 .addSubcommand(s=>s.setName("end").setDescription("End the active session."))
 .addSubcommand(s=>s.setName("status").setDescription("Check session status.")),
 async execute(i,client,db,saveData){
  db.sessions ||= {};const current=db.sessions[i.guildId],sub=i.options.getSubcommand();
  if(sub==="status")return i.reply({embeds:[new EmbedBuilder().setColor(0x17365D).setTitle("SHORELINE DISTRICT | SESSION STATUS").setDescription(current?.active?`🟢 **Session active**\nStarted by <@${current.startedBy}> • <t:${Math.floor(current.startedAt/1000)}:R>\n${current.details||"No additional details."}`:"There is no active session.")],ephemeral:true});
  if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return i.reply({content:"Manage Server permission required.",ephemeral:true});
  if(sub==="start"){if(current?.active)return i.reply({content:"A session is already active.",ephemeral:true});const details=i.options.getString("details")||"Join the server and follow all community roleplay rules.";db.sessions[i.guildId]={active:true,startedBy:i.user.id,startedAt:Date.now(),details};saveData();return i.reply({embeds:[new EmbedBuilder().setColor(0x23865B).setTitle("SHORELINE DISTRICT | SESSION STARTING").setDescription(details).setTimestamp()]});}
  if(!current?.active)return i.reply({content:"There is no active session.",ephemeral:true});
  const elapsed=Math.floor((Date.now()-current.startedAt)/60000);db.sessions[i.guildId]={active:false,endedAt:Date.now(),lastDurationMinutes:elapsed};saveData();
  return i.reply({embeds:[new EmbedBuilder().setColor(0x17365D).setTitle("SHORELINE DISTRICT | SESSION CONCLUDED").setDescription(`Session ended. Duration: **${elapsed} minutes**.`).setTimestamp()]});
 }
};