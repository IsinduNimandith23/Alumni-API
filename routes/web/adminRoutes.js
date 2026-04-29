const express = require("express");
const router = express.Router();

const adminController = require("../../controllers/adminController");
const { requireAdmin } = require("../../middlewares/authMiddleware");

router.get("/admin/event-grant", requireAdmin, adminController.getEventGrantPage);
router.post("/admin/event-grant/:userId/grant", requireAdmin, adminController.grantEventAppearance);
router.post("/admin/event-grant/:userId/revoke", requireAdmin, adminController.revokeEventAppearance);

module.exports = router;
