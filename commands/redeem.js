const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const sendAdminLog = require("../utils/adminLog");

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
    await interaction.deferReply({ ephemeral: true });

    const token = interaction.options.getString("token");

    try {
      const res = await fetch(`${process.env.API_URL}/redeem-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bot-secret": process.env.DISCORD_BOT_SECRET,
          "x-discord-id": interaction.user.id,
        },
        body: JSON.stringify({
          token: token
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        return interaction.editReply({
          content: `❌ ${data.error || "Redeem failed"}`,
          ephemeral: true,
        });
      }

      const receiptEmbed = new EmbedBuilder()
        .setColor(0x2B2D31) // Clean dark professional
        .setTitle("🧾 Luna Luxe — Purchase Receipt")
        .setDescription(
          "Thank you for your purchase from **Luna Luxe**.\n" +
          "This receipt serves as your **official proof of purchase**."
        )
        .addFields(
          {
            name: "📄 Receipt Number",
            value: `\`${data.receiptNumber}\``,
          },
          {
            name: "👤 Discord User",
            value: `<@${interaction.user.id}>`,
            inline: true,
          },
          {
            name: "🎮 Roblox User ID",
            value: data.userId,
            inline: true,
          },
          {
            name: "📦 Product ID",
            value: data.productId,
          },
          {
            name: "🕒 Redeemed On",
            value: `<t:${Math.floor(data.redeemedAt / 1000)}:F>`,
          },
          {
            name: "🔐 Verification Status",
            value: "✅ Verified & Recorded in Luna Luxe Systems",
          }
        )
        .setFooter({
          text: "Luna Luxe Inc. ©️ — All rights reserved",
        })
        .setTimestamp();

      try {
        await interaction.user.send({ embeds: [receiptEmbed] });
      } catch (err) {
        console.warn("⚠️ Could not DM user receipt:", err);
      }

      /* ───────────── USER DM EMBED ───────────── */

      const userEmbed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("🧾 Purchase Confirmation")
        .setDescription(
          "Thank you for your purchase from **Luna Luxe**.\n\n" +
          "This message serves as your **official proof of purchase**."
        )
        .addFields(
          { name: "👤 User ID", value: data.userId, inline: true },
          { name: "📦 Product ID", value: data.productId, inline: true },
          { name: "🔑 Token", value: `\`${token}\`` },
          {
            name: "🕒 Redeemed At",
            value: `<t:${Math.floor(Date.now() / 1000)}:F>`,
          },
          { name: "🔐 Verification Status", value: "✅ Verified & Recorded" }
        )
        .setFooter({ text: "Luna Luxe Inc. ©️" })
        .setTimestamp();

      // Attempt DM
      try {
        await interaction.user.send({ embeds: [userEmbed] });
      } catch {
        console.warn("Could not DM user");
      }

      const ownerIds = process.env.OWNER_IDS.split(",");

      for (const ownerId of ownerIds) {
        const owner = await interaction.client.users.fetch(ownerId);
        await owner.send(
          `🛡️ **Token Redeemed**\n\n` +
          `👤 Discord: ${interaction.user.tag}\n` +
          `📦 Product: ${data.productId}\n` +
          `🧾 Receipt: ${data.receiptNumber}`
        );
      }


      /* ───────────── ADMIN LOG EMBED ───────────── */

      const adminEmbed = new EmbedBuilder()
        .setColor(0x2ECC71)
        .setTitle("✅ Token Redeemed")
        .setDescription("A purchase token has been successfully redeemed.")
        .addFields(
          { name: "👤 Redeemed By", value: `<@${interaction.user.id}>`, inline: true },
          { name: "📦 Product ID", value: data.productId, inline: true },
          { name: "🔐 Token", value: `\`${token}\`` }
        )
        .setFooter({ text: "Luna Luxe Inc. ©" })
        .setTimestamp();

      await sendAdminLog(interaction.client, adminEmbed);

      /* ───────────── FINAL RESPONSE ───────────── */

      await interaction.editReply({
        content:
          "✅ | **Token redeemed successfully!**\n" +
          "📨 | A purchase confirmation has been sent to your DMs." +
          "✨ | Consider leaving a review about your experience!!!",
      });

    } catch (err) {
      console.error("Redeem error:", err);
      return interaction.editReply({
        content: "❌ Server error. Please try again later.",
        ephemeral: true,
      });
    }
  },
};
