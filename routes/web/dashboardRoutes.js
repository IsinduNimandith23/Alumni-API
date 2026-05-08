const express = require("express");
const router = express.Router();

const dashboardController = require("../../controllers/dashboardController");
const { requireAuth } = require("../../middlewares/authMiddleware");

router.get("/", dashboardController.getHomePage);

router.get("/dashboard", requireAuth, dashboardController.getAnalyticsPage);
router.get("/charts", requireAuth, dashboardController.getChartsPage);
router.get("/alumni", requireAuth, dashboardController.getAlumniPage);
router.get("/dashboard/export-csv", requireAuth, dashboardController.exportAlumniCsv);

// temporary dev/testing route
router.post("/run-winner-selection", requireAuth, dashboardController.runWinnerSelectionNow);

module.exports = router;