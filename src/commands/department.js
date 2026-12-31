const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const BLUE=0x17365D;
function getStore(db,id){db.departments ||= {};db.departments[id] ||= {};return db.departments[id];}
function card(title,body){return new EmbedBuilder().setColor(BLUE).setTitle("SHORELINE DISTRICT | "+title).setDescription(body).setTimestamp();}
module.exports={
 data:new SlashCommandBuilder().setName("department").setDescription("Manage Shoreline District roleplay departments.")
 .addSubcommand(s=>s.setName("list").setDescription("List configured departments."))
 .addSubcommand(s=>s.setName("create").setDescription("Create a department.").addStringOption(o=>o.setName("name").setDescription("Department name").setRequired(true).setMaxLength(60)))
 .addSubcommand(s=>s.setName("add").setDescription("Add a member to a department.").addStringOption(o=>o.setName("department").setDescription("Department name").setRequired(true).setMaxLength(60)).addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("rank").setDescription("Starting rank").setMaxLength(40)))
 .addSubcommand(s=>s.setName("remove").setDescription("Remove a member from a department.").addStringOption(o=>o.setName("department").setDescription("Department name").setRequired(true)).addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)))
 .addSubcommand(s=>s.setName("roster").setDescription("View a department roster.").addStringOption(o=>o.setName("department").setDescription("Department name").setRequired(true)))
 .addSubcommand(s=>s.setName("rank").setDescription("Update a member's department rank.").addStringOption(o=>o.setName("department").setDescription("Department name").setRequired(true)).addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("rank").setDescription("New rank").setRequired(true).setMaxLength(40))),
 async execute(i,client,db,saveData){
  const sub=i.options.getSubcommand(), data=getStore(db,i.guildId);
  if(sub==="list"){const rows=Object.values(data);return i.reply({embeds:[card("Departments",rows.length?rows.map(d=>`• **${d.name}** — ${Object.keys(d.members||{}).length} members`).join("\n"):"No departments have been configured.")]});}
  if(!i.memberPermissions.has(PermissionFlagsBits.ManageRoles))return i.reply({content:"Manage Roles permission is required.",ephemeral:true});
  if(sub==="create"){const name=i.options.getString("name",true).trim(),key=name.toLowerCase();if(data[key])return i.reply({content:"That department already exists.",ephemeral:true});data[key]={name,members:{},createdAt:Date.now(),createdBy:i.user.id};saveData();return i.reply({embeds:[card("Department Created",`**${name}** has been added.`)]});}
  const key=i.options.getString("department",true).trim().toLowerCase(),dept=data[key];
  if(!dept)return i.reply({content:"Department not found. Use /department list.",ephemeral:true});
  const member=i.options.getUser("member",true);
  if(sub==="add"){dept.members ||= {};dept.members[member.id]={rank:i.options.getString("rank")||"Member",joinedAt:Date.now(),addedBy:i.user.id};saveData();return i.reply({embeds:[card("Member Added",`${member} added to **${dept.name}**.`)]});}
  if(!dept.members?.[member.id])return i.reply({content:"That member is not in this department.",ephemeral:true});
  if(sub==="remove"){delete dept.members[member.id];saveData();return i.reply({embeds:[card("Member Removed",`${member} removed from **${dept.name}**.`)]});}
  if(sub==="rank"){const rank=i.options.getString("rank",true);dept.members[member.id].rank=rank;saveData();return i.reply({embeds:[card("Rank Updated",`${member} is now **${rank}** in **${dept.name}**.`)]});}
  if(sub==="roster"){const rows=Object.entries(dept.members||{});return i.reply({embeds:[card(dept.name+" Roster",rows.length?rows.map(([id,m])=>`• <@${id}> — **${m.rank}**`).join("\n"):"No members recorded.")]});}
 }
};