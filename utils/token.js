const crypto = require("crypto");

/**
 * Generates a 64-character hex string using 32 cryptographically random bytes.
 * Used for email verification tokens and password-reset tokens.
 * The raw token is emailed to the user; only its hash is stored in the DB.
 */
const generateRawToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

/**
 * One-way SHA-256 hash of a token.
 * Storing hashes instead of raw tokens means a database breach cannot be used
 * to verify accounts or reset passwords without access to the email link.
 */
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Generates a prefixed API key: "aip_" followed by 48 random hex characters.
 * The prefix makes keys identifiable in logs without exposing the secret part.
 * Like email tokens, only the SHA-256 hash is stored — the raw key is shown once.
 */
const generateApiKey = () => {
  return `aip_${crypto.randomBytes(24).toString("hex")}`;
};

module.exports = {
  generateRawToken,
  hashToken,
  generateApiKey,
};
