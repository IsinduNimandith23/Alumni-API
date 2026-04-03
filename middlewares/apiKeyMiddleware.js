const ApiKey = require("../models/ApiKey");
const ApiUsageLog = require("../models/ApiUsageLog");
const { hashToken } = require("../utils/token");

const requireApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid bearer token" });
    }

    const rawKey = authHeader.replace("Bearer ", "").trim();
    const keyHash = hashToken(rawKey);

    const apiKey = await ApiKey.findOne({ keyHash });

    if (!apiKey || apiKey.isRevoked) {
      return res.status(401).json({ message: "Invalid or revoked API key" });
    }

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      return res.status(401).json({ message: "API key has expired" });
    }

    req.apiKey = apiKey;
    req.apiKeyOwnerId = apiKey.userId;

    res.on("finish", async () => {
      try {
        await ApiUsageLog.create({
          apiKeyId: apiKey._id,
          endpoint: req.originalUrl,
          method: req.method,
          statusCode: res.statusCode,
          ipAddress: req.ip,
          userAgent: req.get("user-agent") || "",
          usedAt: new Date(),
        });

        apiKey.lastUsedAt = new Date();
        await apiKey.save();
      } catch (logError) {
        console.error("API usage logging failed:", logError.message);
      }
    });

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireApiKey,
};