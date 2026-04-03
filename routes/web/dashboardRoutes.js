const express = require("express");
const router = express.Router();

const dashboardController = require("../../controllers/dashboardController");
const { requireAuth } = require("../../middlewares/authMiddleware");

router.get("/", dashboardController.getHomePage);

// temporary dev/testing route
router.post("/run-winner-selection", requireAuth, dashboardController.runWinnerSelectionNow);

module.exports = router;