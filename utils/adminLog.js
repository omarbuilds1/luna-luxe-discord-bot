const { EmbedBuilder } = require("discord.js");

module.exports = async function sendAdminLog(client, embed) {
  try {
    const channel = await client.channels.fetch("1457454357846163742");
    if (!channel) return;

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error("Admin log error:", err);
  }
};
