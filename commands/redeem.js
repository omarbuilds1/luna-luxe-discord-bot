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

    if (interaction.channelId !== allowedChannel) {
      return interaction.reply({
        content: `❌ Use this command in <#${allowedChannel}>`,
        ephemeral: true,
      });
    }

    const token = interaction.options.getString("token");

    await interaction.deferReply({ ephemeral: true });

    try {
      const res = await fetch(`${process.env.API_URL}/redeem-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.API_SECRET,
        },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (!res.ok) {
        return interaction.editReply(`❌ ${data.error || "Redeem failed"}`);
      }

      return interaction.editReply(
        `✅ **Redeemed Successfully!**\n🎁 Product ID: **${data.productId}**`
      );

    } catch (err) {
      console.error("Redeem error:", err);
      return interaction.editReply("❌ Server error. Try again later.");
    }
  },
};
