const express = require("express");
const router = express.Router();

module.exports = (client) => {
  router.post("/token-created", async (req, res) => {
    if (req.headers["x-bot-secret"] !== process.env.DISCORD_BOT_SECRET) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const {
      discordId,
      ownerIds,
      token,
      productId,
      receiptNumber,
      expiresAt,
      robloxUsername,
    } = req.body;

    try {
      // DM buyer
      const user = await client.users.fetch(discordId);
      await user.send(
        `🧾 **Luna Luxe Purchase Confirmed**\n\n` +
        `👤 Roblox: **${robloxUsername}**\n` +
        `📦 Product ID: **${productId}**\n` +
        `🔐 Token:\n\`\`\`${token}\`\`\`\n` +
        `⏰ Expires: <t:${Math.floor(expiresAt / 1000)}:F>\n\n` +
        `⚠️ Do not share this token.`
      );

      // DM owners
      for (const ownerId of ownerIds) {
        const owner = await client.users.fetch(ownerId);
        await owner.send(
          `🛡️ **Token Created**\n\n` +
          `👤 Discord ID: ${discordId}\n` +
          `🎮 Roblox: ${robloxUsername}\n` +
          `📦 Product: ${productId}\n` +
          `🧾 Receipt: ${receiptNumber}\n` +
          `🔐 Token:\n\`\`\`${token}\`\`\``
        );
      }

      res.json({ success: true });
    } catch (err) {
      console.error("❌ Discord DM error:", err);
      res.status(500).json({ error: "Failed to send DMs" });
    }
  });

  return router;
};
