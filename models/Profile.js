const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    isFeaturedToday: {
      type: Boolean,
      default: false,
    },
    appearanceCountMonth: {
      type: Number,
      default: 0,
    },
    appearanceMonth: {
      type: String,
      default: "",
    },
    extraAppearanceGranted: {
      type: Boolean,
      default: false,
    },
    programme: {
      type: String,
      trim: true,
      default: ""
    },
    graduationYear: {
      type: Number,
      default: null
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);