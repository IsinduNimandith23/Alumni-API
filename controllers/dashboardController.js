const { getFeaturedAlumnus, activateWinnerForDate } = require("../services/winnerService");
const { getTomorrowDateOnly } = require("../utils/date");

const getHomePage = async (req, res, next) => {
  try {
    const featuredProfile = await getFeaturedAlumnus();

    res.render("dashboard/index", {
      title: "Alumni Influencer Platform",
      featuredProfile,
    });
  } catch (error) {
    next(error);
  }
};

const runWinnerSelectionNow = async (req, res, next) => {
  try {
    const tomorrow = getTomorrowDateOnly();
    const result = await activateWinnerForDate(tomorrow);

    req.flash("success_msg", result.message);
    res.redirect("/");
  } catch (error) {
    next(error);
  }
};

const getAnalyticsPage = async (req, res, next) => {
  try {
    res.render("dashboard/analytics", {
      title: "Analytics Dashboard"
    });
  } catch (error) {
    next(error);
  }
};

const getChartsPage = async (req, res, next) => {
  try {
    res.render("dashboard/charts", {
      title: "Charts Dashboard"
    });
  } catch (error) {
    next(error);
  }
};

const getAlumniPage = async (req, res, next) => {
  try {
    res.render("dashboard/alumni", {
      title: "Alumni Directory"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHomePage,
  runWinnerSelectionNow,
  getAnalyticsPage,
  getChartsPage,
  getAlumniPage
};