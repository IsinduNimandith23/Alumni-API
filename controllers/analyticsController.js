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
    const { programme, graduationYear, industrySector } = req.query;
    const data = await analyticsService.getAlumniList({ programme, graduationYear, industrySector });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getIndustrySectors = async (req, res, next) => {
  try {
    const data = await analyticsService.getIndustrySectors();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getGeographicDistribution = async (req, res, next) => {
  try {
    const data = await analyticsService.getGeographicDistribution();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getSkillsGap = async (req, res, next) => {
  try {
    const data = await analyticsService.getSkillsGap();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getFilterOptions = async (req, res, next) => {
  try {
    const [programmes, graduationYears] = await Promise.all([
      analyticsService.getDistinctProgrammes(),
      analyticsService.getDistinctGraduationYears(),
    ]);
    res.json({ success: true, data: { programmes, graduationYears } });
  } catch (error) {
    next(error);
  }
};