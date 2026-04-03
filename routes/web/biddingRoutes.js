const express = require("express");
const router = express.Router();

const biddingController = require("../../controllers/biddingController");
const { requireAuth } = require("../../middlewares/authMiddleware");
const handleValidationErrors = require("../../middlewares/validateMiddleware");
const {
  placeBidValidation,
  increaseBidValidation,
} = require("../../validators/biddingValidators");

router.get("/bidding", requireAuth, biddingController.getBiddingPage);

router.post(
  "/bidding/place",
  requireAuth,
  placeBidValidation,
  handleValidationErrors("bidding/index", "Bidding System"),
  biddingController.placeBid
);

router.post(
  "/bidding/:id/increase",
  requireAuth,
  increaseBidValidation,
  handleValidationErrors("bidding/index", "Bidding System"),
  biddingController.increaseBid
);

router.post("/bidding/:id/cancel", requireAuth, biddingController.cancelBid);

module.exports = router;