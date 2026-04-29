const User = require("../models/User");
const Profile = require("../models/Profile");

const getEventGrantPage = async (req, res, next) => {
  try {
    const alumni = await User.find({ role: "alumnus" }).lean();

    const profiles = await Profile.find({
      userId: { $in: alumni.map((u) => u._id) },
    }).lean();

    const profileMap = {};
    profiles.forEach((p) => {
      profileMap[p.userId.toString()] = p;
    });

    const alumniWithProfiles = alumni.map((u) => ({
      ...u,
      profile: profileMap[u._id.toString()] || null,
    }));

    res.render("admin/event-grant", {
      title: "Grant Event Appearance",
      alumni: alumniWithProfiles,
    });
  } catch (error) {
    next(error);
  }
};

const grantEventAppearance = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const profile = await Profile.findOne({ userId });
    if (!profile) {
      req.flash("error_msg", "Alumni profile not found");
      return res.redirect("/admin/event-grant");
    }

    profile.extraAppearanceGranted = true;
    await profile.save();

    req.flash("success_msg", "4th bid slot granted successfully");
    res.redirect("/admin/event-grant");
  } catch (error) {
    next(error);
  }
};

const revokeEventAppearance = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const profile = await Profile.findOne({ userId });
    if (!profile) {
      req.flash("error_msg", "Alumni profile not found");
      return res.redirect("/admin/event-grant");
    }

    profile.extraAppearanceGranted = false;
    await profile.save();

    req.flash("success_msg", "4th bid slot revoked");
    res.redirect("/admin/event-grant");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEventGrantPage,
  grantEventAppearance,
  revokeEventAppearance,
};
