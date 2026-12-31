const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
module.exports = {
 data: new SlashCommandBuilder().setName("clear").setDescription("Bulk-delete recent messages (up to 100).")
  .addIntegerOption(o=>o.setName("amount").setDescription("Number of messages to delete").setRequired(true).setMinValue(1).setMaxValue(100)),
 async execute(i) {
  if(!i.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) return i.reply({content:"You need **Manage Messages** permission.",ephemeral:true});
  if(!i.guild.members.me.permissionsIn(i.channel).has(PermissionFlagsBits.ManageMessages)) return i.reply({content:"I need **Manage Messages** permission in this channel.",ephemeral:true});
  const amount=i.options.getInteger("amount",true);
  const deleted=await i.channel.bulkDelete(amount,true);
  return i.reply({content:`🧹 Deleted ${deleted.size} recent messages. (Messages older than 14 days are skipped by Discord.)`,ephemeral:true});
 }
};