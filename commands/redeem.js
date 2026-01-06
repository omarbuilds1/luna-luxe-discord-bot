const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("redeem")
    .setDescription("Redeem a Luna Luxe purchase token")
    .addStringOption(option =>
      option
        .setName("token")
        .setDescription("Your purchase token")
        .setRequired(true)
    ),

  async execute(interaction) {
    const allowedChannel = process.env.REDEEM_CHANNEL_ID;

    // ❌ Block wrong channels
    if (interaction.channelId !== allowedChannel) {
      return interaction.reply({
        content: `❌ Please use this command in <#${allowedChannel}>`,
        ephemeral: true,
      });
    }

    const token = interaction.options.getString("token");

    try {
      const response = await fetch(`${process.env.API_URL}/redeem-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        return interaction.reply({
          content: `❌ ${data.error || "Invalid token"}`,
          ephemeral: true,
        });
      }

      return interaction.reply({
        content: `✅ **Token Redeemed Successfully!**\n🎁 Product ID: **${data.productId}**`,
        ephemeral: true,
      });

    } catch (error) {
      console.error("Redeem error:", error);
      return interaction.reply({
        content: "❌ Server error. Please try again later.",
        ephemeral: true,
      });
    }
  },
};
