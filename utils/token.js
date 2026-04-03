const crypto = require("crypto");

const generateRawToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const generateApiKey = () => {
  return `aip_${crypto.randomBytes(24).toString("hex")}`;
};

module.exports = {
  generateRawToken,
  hashToken,
  generateApiKey,
};