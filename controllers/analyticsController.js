const analyticsService = require("../services/analyticsService");

exports.getOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getOverview();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getTopJobTitles = async (req, res, next) => {
  try {
    const data = await analyticsService.getTopJobTitles();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getTopEmployers = async (req, res, next) => {
  try {
    const data = await analyticsService.getTopEmployers();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getTopCertifications = async (req, res, next) => {
  try {
    const data = await analyticsService.getTopCertifications();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getTopCertificationProviders = async (req, res, next) => {
  try {
    const data = await analyticsService.getTopCertificationProviders();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getCertificationTrends = async (req, res, next) => {
  try {
    const data = await analyticsService.getCertificationTrends();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getAlumniList = async (req, res, next) => {
  try {
    const data = await analyticsService.getAlumniList();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};