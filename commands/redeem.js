const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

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
        return interaction.reply({
          content: `❌ ${data.error || "Redeem failed"}`,
          ephemeral: true,
        });
      }

      // ✅ Create confirmation embed
      const embed = new EmbedBuilder()
        .setColor(0x5865F2) // Discord blurple
        .setTitle("🧾 Purchase Confirmation")
        .setDescription(
          "Thank you for your purchase from **Luna Luxe**.\n\n" +
          "This message serves as your **official proof of purchase**."
        )
        .addFields(
          {
            name: "👤 User ID",
            value: data.userId,
            inline: true,
          },
          {
            name: "📦 Product ID",
            value: data.productId,
            inline: true,
          },
          {
            name: "🔑 Token",
            value: `\`${token}\``,
          },
          {
            name: "🕒 Redeemed At",
            value: `<t:${Math.floor(Date.now() / 1000)}:F>`,
          },
          {
            name: "🔐 Verification Status",
            value: "✅ Verified & Recorded",
          }
        )
        .setFooter({
          text: "Luna Luxe Inc. ©️",
        })
        .setTimestamp();

      // 📨 Attempt DM
      try {
        await interaction.user.send({ embeds: [embed] });
      } catch (dmError) {
        console.warn("DM failed:", dmError);
      }

      // ✅ Ephemeral confirmation
      return interaction.reply({
        content:
          "✅ **Token redeemed successfully!**\n" +
          "📨 A purchase confirmation has been sent to your DMs.",
        ephemeral: true,
      });

    } catch (err) {
      console.error("Redeem error:", err);
      return interaction.reply({
        content: "❌ Server error. Please try again later.",
        ephemeral: true,
      });
    }
  },
};
