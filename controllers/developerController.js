const ApiKey = require("../models/ApiKey");
const ApiUsageLog = require("../models/ApiUsageLog");
const { generateApiKey, hashToken } = require("../utils/token");

const getApiKeysPage = async (req, res, next) => {
  try {
    const apiKeys = await ApiKey.find({ userId: req.session.user.id }).sort({ createdAt: -1 });

    res.render("developer/api-keys", {
      title: "Manage API Keys",
      apiKeys,
      generatedKey: null,
      errors: [],
      oldInput: {},
    });
  } catch (error) {
    next(error);
  }
};

const createApiKey = async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();

    if (!name) {
      const apiKeys = await ApiKey.find({ userId: req.session.user.id }).sort({ createdAt: -1 });
      return res.status(400).render("developer/api-keys", {
        title: "Manage API Keys",
        apiKeys,
        generatedKey: null,
        errors: [{ msg: "Key name is required" }],
        oldInput: req.body,
      });
    }

    const VALID_SCOPES = ["read:alumni_of_day", "read:alumni", "read:analytics", "read:donations"];
    const rawScopes = Array.isArray(req.body.scopes) ? req.body.scopes : [req.body.scopes].filter(Boolean);
    const scopes = rawScopes.filter((s) => VALID_SCOPES.includes(s));

    if (!scopes.length) {
      const apiKeys = await ApiKey.find({ userId: req.session.user.id }).sort({ createdAt: -1 });
      return res.status(400).render("developer/api-keys", {
        title: "Manage API Keys",
        apiKeys,
        generatedKey: null,
        errors: [{ msg: "Select at least one permission scope" }],
        oldInput: req.body,
      });
    }

    const rawKey = generateApiKey();
    const keyHash = hashToken(rawKey);

    await ApiKey.create({
      userId: req.session.user.id,
      name,
      keyHash,
      keyPrefix: rawKey.slice(0, 12),
      scopes,
      isRevoked: false,
    });

    const apiKeys = await ApiKey.find({ userId: req.session.user.id }).sort({ createdAt: -1 });

    res.render("developer/api-keys", {
      title: "Manage API Keys",
      apiKeys,
      generatedKey: rawKey,
      errors: [],
      oldInput: {},
    });
  } catch (error) {
    next(error);
  }
};

const revokeApiKey = async (req, res, next) => {
  try {
    const apiKey = await ApiKey.findOneAndUpdate({
      _id: req.params.id,
      userId: req.session.user.id,
    }, {
      isRevoked: true,
    }, {
      new: true,
    });

    if (!apiKey) {
      req.flash("error_msg", "API key not found");
      return res.redirect("/developer/api-keys");
    }

    req.flash("success_msg", "API key revoked successfully");
    res.redirect("/developer/api-keys");
  } catch (error) {
    next(error);
  }
};

const getUsageLogsPage = async (req, res, next) => {
  try {
    const apiKeys = await ApiKey.find({ userId: req.session.user.id });
    const apiKeyIds = apiKeys.map((k) => k._id);

    const usageLogs = await ApiUsageLog.find({
      apiKeyId: { $in: apiKeyIds },
    })
      .populate("apiKeyId")
      .sort({ usedAt: -1 });

    res.render("developer/usage-logs", {
      title: "API Usage Logs",
      usageLogs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApiKeysPage,
  createApiKey,
  revokeApiKey,
  getUsageLogsPage,
};