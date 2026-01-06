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
  const token = interaction.options.getString("token");

  await interaction.deferReply({ ephemeral: true });

  try {
    const res = await fetch(`${process.env.API_URL}/redeem-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bot-secret": process.env.DISCORD_BOT_SECRET,
      },
      body: JSON.stringify({ token }),
    });

    const data = await res.json();

    if (!res.ok) {
      return interaction.editReply(`❌ ${data.error || "Redeem failed"}`);
    }

    return interaction.editReply(
      `✅ **Token Redeemed!**\n🎁 Product ID: **${data.productId}**`
    );

    } catch (err) {
      console.error("Redeem error:", err);
      return interaction.reply({
        content: "❌ Server error. Please try again later.",
        ephemeral: true,
      });
    }
  },
};
