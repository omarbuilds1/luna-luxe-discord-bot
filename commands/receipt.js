const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("receipt")
    .setDescription("View a Luna Luxe purchase receipt")
    .addStringOption(option =>
      option
        .setName("number")
        .setDescription("Receipt number")
        .setRequired(true)
    ),

  async execute(interaction) {
    const receiptNumber = interaction.options.getString("number");

    await interaction.deferReply({ ephemeral: true });

    try {
      const res = await fetch(
        `${process.env.API_URL}/receipt/${receiptNumber}`,
        {
          headers: {
            "x-bot-secret": process.env.DISCORD_BOT_SECRET,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        return interaction.editReply("❌ Receipt not found.");
      }

      // 🔐 Ownership check
      if (data.discordId !== interaction.user.id) {
        return interaction.editReply("❌ You are not allowed to view this receipt.");
      }

      const embed = new EmbedBuilder()
        .setColor(0x2B2D31)
        .setTitle("🧾 Luna Luxe — Receipt Lookup")
        .addFields(
          { name: "📄 Receipt Number", value: `\`${data.receiptNumber}\`` },
          { name: "📦 Product ID", value: data.productId },
          {
            name: "🕒 Redeemed On",
            value: `<t:${Math.floor(data.redeemedAt / 1000)}:F>`,
          },
          {
            name: "🔐 Verification",
            value: "✅ Verified & Valid",
          }
        )
        .setFooter({ text: "Luna Luxe Inc. ©️" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

    } catch (err) {
      console.error("Receipt lookup error:", err);
      await interaction.editReply("❌ Server error.");
    }
  },
};
