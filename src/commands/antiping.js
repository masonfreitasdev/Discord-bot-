const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data:new SlashCommandBuilder().setName("antiping").setDescription("Configure anti-ping protection for an owner role.")
  .addRoleOption(o=>o.setName("role").setDescription("Role whose members are protected from pings").setRequired(true)),
 async execute(i,client,db,saveData) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return i.reply({content:"You need **Manage Server** permission to configure anti-ping.",ephemeral:true});
  const role=i.options.getRole("role",true);
  db.antipingRoles ||= {};
  db.antipingRoles[i.guild.id]=role.id;
  saveData();
  return i.reply({content:`🛡️ Anti-ping enabled. Members with ${role} are protected from direct user pings and role mentions.\nThe bot needs **View Channel** and **Manage Messages** permissions in channels where you want it to enforce this.`,ephemeral:true});
 }
};