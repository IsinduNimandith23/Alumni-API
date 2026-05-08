const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    keyHash: {
      type: String,
      required: true,
      unique: true,
    },
    keyPrefix: {
      type: String,
      required: true,
    },
    // Scopes gate which endpoints a key can reach. Each client type gets only the
    // scopes it needs so a compromised key cannot access other clients' endpoints.
    scopes: {
      type: [String],
      enum: ["read:alumni_of_day", "read:alumni", "read:analytics", "read:donations"],
      default: ["read:alumni_of_day"],
    },
    isRevoked: {
      type: Boolean,
      default: false,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ApiKey", apiKeySchema);