const Bid = require("../models/Bid");
const Profile = require("../models/Profile");
const User = require("../models/User");
const { getTomorrowDateOnly, getMonthKey } = require("../utils/date");
const { sendBidWonEmail, sendBidLostEmail } = require("./emailService");

const activateWinnerForDate = async (targetDate) => {
  const dateOnly = new Date(targetDate);
  dateOnly.setHours(0, 0, 0, 0);

  const bids = await Bid.find({
    bidDate: dateOnly,
    isActive: true,
    status: { $ne: "cancelled" },
  }).sort({ amount: -1, createdAt: 1 });

  if (!bids.length) {
    return { success: false, message: "No active bids found for target date" };
  }

  const winningBid = bids[0];

  await Bid.updateMany(
    { bidDate: dateOnly, isActive: true, _id: { $ne: winningBid._id } },
    { $set: { status: "lost" } }
  );

  winningBid.status = "won";
  await winningBid.save();

  await Profile.updateMany({}, { $set: { isFeaturedToday: false } });

  const winnerProfile = await Profile.findOne({ userId: winningBid.userId });

  if (!winnerProfile) {
    return { success: false, message: "Winner profile not found" };
  }

  const currentMonth = getMonthKey(dateOnly);

  if (winnerProfile.appearanceMonth !== currentMonth) {
    winnerProfile.appearanceMonth = currentMonth;
    winnerProfile.appearanceCountMonth = 0;
  }

  winnerProfile.appearanceCountMonth += 1;
  winnerProfile.isFeaturedToday = true;

  await winnerProfile.save();

  // Send outcome emails — fire-and-forget so a mail failure never breaks winner selection
  const dateLabel = dateOnly.toISOString().split("T")[0];
  const losingBids = bids.slice(1);

  const winnerUser = await User.findById(winningBid.userId).lean();
  if (winnerUser) {
    sendBidWonEmail(winnerUser.email, winnerUser.fullName, dateLabel).catch(() => {});
  }

  if (losingBids.length) {
    const loserIds = losingBids.map((b) => b.userId);
    const loserUsers = await User.find({ _id: { $in: loserIds } }).lean();
    loserUsers.forEach((u) => {
      sendBidLostEmail(u.email, u.fullName, dateLabel).catch(() => {});
    });
  }

  return {
    success: true,
    message: "Winner activated successfully",
    winningBidId: winningBid._id,
    userId: winningBid.userId,
  };
};

const resetFeaturedProfiles = async () => {
  await Profile.updateMany({}, { $set: { isFeaturedToday: false } });
};

const getFeaturedAlumnus = async () => {
  return Profile.findOne({ isFeaturedToday: true }).populate("userId");
};

module.exports = {
  activateWinnerForDate,
  resetFeaturedProfiles,
  getFeaturedAlumnus,
};