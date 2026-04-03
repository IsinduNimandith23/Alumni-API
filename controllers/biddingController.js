const Bid = require("../models/Bid");
const Profile = require("../models/Profile");
const { getTomorrowDateOnly, getMonthKey } = require("../utils/date");

const getMonthlyLimitStatus = async (userId) => {
  const profile = await Profile.findOne({ userId });

  if (!profile) {
    return {
      used: 0,
      limit: 3,
      remaining: 3,
      month: getMonthKey(),
    };
  }

  const currentMonth = getMonthKey();

  if (profile.appearanceMonth !== currentMonth) {
    return {
      used: 0,
      limit: profile.extraAppearanceGranted ? 4 : 3,
      remaining: profile.extraAppearanceGranted ? 4 : 3,
      month: currentMonth,
    };
  }

  const limit = profile.extraAppearanceGranted ? 4 : 3;
  const used = profile.appearanceCountMonth || 0;

  return {
    used,
    limit,
    remaining: Math.max(limit - used, 0),
    month: currentMonth,
  };
};

const refreshBidStatusesForTomorrow = async () => {
  const tomorrow = getTomorrowDateOnly();

  const bids = await Bid.find({
    bidDate: tomorrow,
    isActive: true,
    status: { $ne: "cancelled" },
  }).sort({ amount: -1, createdAt: 1 });

  if (!bids.length) return;

  const winningBidId = bids[0]._id.toString();

  for (const bid of bids) {
    bid.status = bid._id.toString() === winningBidId ? "winning" : "outbid";
    await bid.save();
  }
};

const getBiddingPage = async (req, res, next) => {
  try {
    const tomorrow = getTomorrowDateOnly();

    const myBid = await Bid.findOne({
      userId: req.session.user.id,
      bidDate: tomorrow,
    });

    await refreshBidStatusesForTomorrow();

    const updatedBid = await Bid.findOne({
      userId: req.session.user.id,
      bidDate: tomorrow,
    });

    const bidHistory = await Bid.find({ userId: req.session.user.id }).sort({ createdAt: -1 });

    const monthlyStatus = await getMonthlyLimitStatus(req.session.user.id);

    res.render("bidding/index", {
      title: "Bidding System",
      tomorrow,
      myBid: updatedBid || myBid,
      bidHistory,
      monthlyStatus,
      errors: [],
      oldInput: {},
    });
  } catch (error) {
    next(error);
  }
};

const placeBid = async (req, res, next) => {
  try {
    const tomorrow = getTomorrowDateOnly();
    const amount = Number(req.body.amount);

    const monthlyStatus = await getMonthlyLimitStatus(req.session.user.id);

    if (monthlyStatus.remaining <= 0) {
      req.flash("error_msg", "You have reached your monthly featured appearance limit");
      return res.redirect("/bidding");
    }

    const existingBid = await Bid.findOne({
      userId: req.session.user.id,
      bidDate: tomorrow,
      isActive: true,
    });

    if (existingBid) {
      req.flash("error_msg", "You already placed a bid for tomorrow. Use increase bid.");
      return res.redirect("/bidding");
    }

    await Bid.create({
      userId: req.session.user.id,
      bidDate: tomorrow,
      amount,
      status: "pending",
      isActive: true,
    });

    await refreshBidStatusesForTomorrow();

    req.flash("success_msg", "Bid placed successfully");
    res.redirect("/bidding");
  } catch (error) {
    next(error);
  }
};

const increaseBid = async (req, res, next) => {
  try {
    const bid = await Bid.findOne({
      _id: req.params.id,
      userId: req.session.user.id,
    });

    if (!bid) {
      req.flash("error_msg", "Bid not found");
      return res.redirect("/bidding");
    }

    if (!bid.isActive || bid.status === "cancelled") {
      req.flash("error_msg", "This bid cannot be updated");
      return res.redirect("/bidding");
    }

    const newAmount = Number(req.body.amount);

    if (newAmount <= bid.amount) {
      req.flash("error_msg", "New bid must be greater than your current bid");
      return res.redirect("/bidding");
    }

    bid.amount = newAmount;
    bid.status = "pending";
    await bid.save();

    await refreshBidStatusesForTomorrow();

    req.flash("success_msg", "Bid increased successfully");
    res.redirect("/bidding");
  } catch (error) {
    next(error);
  }
};

const cancelBid = async (req, res, next) => {
  try {
    const bid = await Bid.findOne({
      _id: req.params.id,
      userId: req.session.user.id,
    });

    if (!bid) {
      req.flash("error_msg", "Bid not found");
      return res.redirect("/bidding");
    }

    bid.status = "cancelled";
    bid.isActive = false;
    await bid.save();

    await refreshBidStatusesForTomorrow();

    req.flash("success_msg", "Bid cancelled successfully");
    res.redirect("/bidding");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBiddingPage,
  placeBid,
  increaseBid,
  cancelBid,
};