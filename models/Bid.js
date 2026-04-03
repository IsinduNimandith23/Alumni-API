const mongoose = require("mongoose");

const bidSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bidDate: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ["pending", "winning", "outbid", "won", "lost", "cancelled"],
      default: "pending",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

bidSchema.index({ userId: 1, bidDate: 1 }, { unique: true });

module.exports = mongoose.model("Bid", bidSchema);