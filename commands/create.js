const { SlashCommandBuilder } = require("discord.js");

const OWNER_IDS = process.env.OWNER_IDS.split(",");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("create")
    .setDescription("Create a redeem token (OWNER ONLY)")
    .addStringOption(option =>
      option
        .setName("userid")
        .setDescription("Roblox User ID")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("productid")
        .setDescription("Product ID")
        .setRequired(true)
    ),

  async execute(interaction) {
    // 🔒 Owner check
    if (!OWNER_IDS.includes(interaction.user.id)) {
      return interaction.reply({
        content: "❌ You are not allowed to use this command.",
        ephemeral: true,
      });
    }

    // ⏳ VERY IMPORTANT
    await interaction.deferReply({ ephemeral: true });

    const userId = interaction.options.getString("userid");
    const productId = interaction.options.getString("productid");

    try {
      const res = await fetch(`${process.env.API_URL}/create-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.API_SECRET}`,
        },
        body: JSON.stringify({ userId, productId }),
      });

      const data = await res.json();

      if (!res.ok) {
        return interaction.editReply("❌ Failed to create token.");
      }

      await interaction.editReply(
        `✅ Token created:\n\`${data.token}\``
      );
    } catch (err) {
      console.error("Create command error:", err);
      await interaction.editReply("❌ API error.");
    }
  },
};
