require("dotenv").config();
const {Client,GatewayIntentBits,Events,Collection}=require("discord.js");
const fs=require("node:fs");
const path=require("node:path");
const TOKEN=process.env.DISCORD_TOKEN;
if(!TOKEN){console.error("DISCORD_TOKEN is missing.");process.exit(1);}
const client=new Client({intents:[GatewayIntentBits.Guilds]});
client.commands=new Collection();
const DATA_FILE=path.join(__dirname,"..","data.json");
function loadData(){try{if(!fs.existsSync(DATA_FILE)){fs.writeFileSync(DATA_FILE,JSON.stringify({},null,2));return {};}return JSON.parse(fs.readFileSync(DATA_FILE,"utf8"));}catch(e){console.error("Database load failed:",e);return {};}}
let db=loadData();
function saveData(){try{fs.writeFileSync(DATA_FILE,JSON.stringify(db,null,2));}catch(e){console.error("Database save failed:",e);}}
const commandsPath=path.join(__dirname,"commands");
for(const file of fs.readdirSync(commandsPath).filter(f=>f.endsWith(".js"))){try{const command=require(path.join(commandsPath,file));if(command.data?.name&&typeof command.execute==="function"){client.commands.set(command.data.name,command);console.log("Loaded command:",command.data.name);}else console.warn("Invalid command:",file);}catch(e){console.error("Command load failed:",file,e);}}
client.once(Events.ClientReady,ready=>{console.log("================================");console.log("SHORELINE DISTRICT BOT ONLINE");console.log("Logged in as:",ready.user.tag);console.log("Servers:",ready.guilds.cache.size);console.log("Commands:",client.commands.size);console.log("================================");ready.user.setActivity("Shoreline District | ER:LC");});
client.on(Events.InteractionCreate,async interaction=>{
 if(interaction.isButton()||interaction.isStringSelectMenu()||interaction.isModalSubmit()){const ticket=client.commands.get("ticket");if(ticket?.handleComponent&&(interaction.customId||"").startsWith("sm_ticket:")){try{await ticket.handleComponent(interaction,client,db,saveData);}catch(e){console.error("Ticket component error:",e);const r={content:"Ticket action failed. Please contact staff.",ephemeral:true};if(interaction.replied||interaction.deferred)await interaction.followUp(r).catch(()=>{});else await interaction.reply(r).catch(()=>{});}}return;}
 if(!interaction.isChatInputCommand())return;
 const command=client.commands.get(interaction.commandName);if(!command)return interaction.reply({content:"Command not found. Contact an administrator.",ephemeral:true}).catch(()=>{});
 try{await command.execute(interaction,client,db,saveData);}catch(e){console.error("Command failed:",interaction.commandName,e);const r={content:"Command failed. Check bot logs and permissions.",ephemeral:true};if(interaction.replied||interaction.deferred)await interaction.followUp(r).catch(()=>{});else await interaction.reply(r).catch(()=>{});}
});
client.on(Events.Error,e=>console.error("Discord client error:",e));
process.on("unhandledRejection",e=>console.error("Unhandled rejection:",e));
try{const {createDashboard}=require("./dashboard");createDashboard(client,db,saveData);}catch(e){console.error("Dashboard startup failed:",e);}
client.login(TOKEN).catch(e=>{console.error("Discord login failed:",e);process.exit(1);});
