const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const sendAdminLog = require("../utils/adminLog");

const OWNER_IDS = process.env.OWNER_IDS.split(",");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("create")
    .setDescription("Create a redeem token (OWNER ONLY)")
    .addStringOption(option =>
      option.setName("userid").setDescription("Roblox User ID").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("productid").setDescription("Product ID").setRequired(true)
    ),

  async execute(interaction) {
    if (!OWNER_IDS.includes(interaction.user.id)) {
      return interaction.reply({ content: "❌ Unauthorized.", ephemeral: true });
    }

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
        body: JSON.stringify({
          userId,
          productId,
          discordId: interaction.user.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) return interaction.editReply("❌ Failed to create token.");

      // DM embed
      const dmEmbed = new EmbedBuilder()
        .setTitle("🎟️ Luna Luxe Purchase Token")
        .setColor(0xC084FC)
        .setDescription(
          `Here is your **redeem token**:\n\n` +
          `\`\`\`${data.token}\`\`\`\n` +
          `**Product ID:** ${productId}\n` +
          `⏰ *Token expires in 7 days*`
        )
        .setFooter({ text: "Luna Luxe • Keep this token safe" });

      await interaction.user.send({ embeds: [dmEmbed] });

      await interaction.editReply("✅ Token created and sent via DM.");

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("🧾 Token Created")
        .setDescription("A new purchase token has been generated.")
        .addFields(
          { name: "👤 Created By", value: `<@${interaction.user.id}>`, inline: true },
          { name: "🆔 Roblox User ID", value: userId, inline: true },
          { name: "📦 Product ID", value: productId, inline: true },
          { name: "🔐 Token", value: `\`${data.token}\`` }
        )
        .setFooter({ text: "Luna Luxe Inc. ©" })
        .setTimestamp();

      await sendAdminLog(interaction.client, embed);

    } catch (err) {
      console.error(err);
      await interaction.editReply("❌ API error.");
    }
  },
};
