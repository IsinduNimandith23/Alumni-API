const express = require("express");
const router = express.Router();

const dashboardController = require("../../controllers/dashboardController");
const { requireAuth } = require("../../middlewares/authMiddleware");

router.get("/", dashboardController.getHomePage);

router.get("/analytics", requireAuth, dashboardController.getAnalyticsPage);
router.get("/charts", requireAuth, dashboardController.getChartsPage);
router.get("/alumni", requireAuth, dashboardController.getAlumniPage);

// temporary dev/testing route
router.post("/run-winner-selection", requireAuth, dashboardController.runWinnerSelectionNow);

module.exports = router;