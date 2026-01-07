const crypto = require("crypto");

function generateReceiptNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomInt(100000, 999999);
  return `LL-${year}-${random}`;
}

module.exports = generateReceiptNumber;
