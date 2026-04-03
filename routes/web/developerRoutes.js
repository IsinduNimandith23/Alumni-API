const express = require("express");
const router = express.Router();

const developerController = require("../../controllers/developerController");
const { requireAuth } = require("../../middlewares/authMiddleware");

router.get("/developer/api-keys", requireAuth, developerController.getApiKeysPage);
router.post("/developer/api-keys", requireAuth, developerController.createApiKey);
router.post("/developer/api-keys/:id/revoke", requireAuth, developerController.revokeApiKey);
router.get("/developer/usage-logs", requireAuth, developerController.getUsageLogsPage);

module.exports = router;