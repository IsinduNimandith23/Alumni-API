const ApiKey = require("../models/ApiKey");
const ApiUsageLog = require("../models/ApiUsageLog");
const { hashToken } = require("../utils/token");

/**
 * Validates the Bearer token in the Authorization header.
 * Raw keys are never stored — we hash the incoming token and compare against
 * stored hashes, so even if the database is compromised, keys cannot be reused.
 * Attaches the matching ApiKey document to req.apiKey for downstream middleware.
 */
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

    // Log usage asynchronously after the response is sent so it never delays
    // the API response. Errors in logging are caught silently to avoid
    // cascading failures into the main request.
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

/**
 * Middleware factory that enforces a specific permission scope.
 * Must be used AFTER requireApiKey (depends on req.apiKey being set).
 * Returns a descriptive 403 if the key lacks the required scope — it does not
 * degrade silently, so scope mismatches are immediately visible during testing.
 */
const requireScope = (scope) => (req, res, next) => {
  if (!req.apiKey) {
    return res.status(401).json({ message: "Authentication required" });
  }
  if (!req.apiKey.scopes.includes(scope)) {
    return res.status(403).json({
      message: `Forbidden: this API key does not have the '${scope}' permission`,
    });
  }
  next();
};

module.exports = {
  requireApiKey,
  requireScope,
};
