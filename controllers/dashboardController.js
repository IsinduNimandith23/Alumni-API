const { getFeaturedAlumnus, activateWinnerForDate } = require("../services/winnerService");
const { getTomorrowDateOnly } = require("../utils/date");
const analyticsService = require("../services/analyticsService");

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
    const [overview, topJobTitles, topCertifications, topSectors] = await Promise.all([
      analyticsService.getOverview(),
      analyticsService.getTopJobTitles(),
      analyticsService.getTopCertifications(),
      analyticsService.getIndustrySectors(),
    ]);

    res.render("dashboard/analytics", {
      title: "Dashboard",
      overview,
      topJobTitles,
      topCertifications,
      topSectors,
    });
  } catch (error) {
    next(error);
  }
};

const getChartsPage = async (req, res, next) => {
  try {
    const filters = {
      programme: req.query.programme || "",
      graduationYear: req.query.graduationYear || "",
    };

    const [
      jobTitles,
      employers,
      certifications,
      providers,
      trends,
      sectors,
      geographic,
      skillsGap,
      programmes,
      years,
    ] = await Promise.all([
      analyticsService.getTopJobTitles(filters),
      analyticsService.getTopEmployers(filters),
      analyticsService.getTopCertifications(filters),
      analyticsService.getTopCertificationProviders(filters),
      analyticsService.getCertificationTrends(filters),
      analyticsService.getIndustrySectors(filters),
      analyticsService.getGeographicDistribution(filters),
      analyticsService.getSkillsGap(filters),
      analyticsService.getDistinctProgrammes(),
      analyticsService.getDistinctGraduationYears(),
    ]);

    res.render("dashboard/charts", {
      title: "Analytics Charts",
      chartData: JSON.stringify({ jobTitles, employers, certifications, providers, trends, sectors, geographic, skillsGap }),
      programmes,
      years: years.sort((a, b) => b - a),
      activeFilters: filters,
    });
  } catch (error) {
    next(error);
  }
};

const getAlumniPage = async (req, res, next) => {
  try {
    const { programme, graduationYear, industrySector } = req.query;
    const [alumni, filterOptions] = await Promise.all([
      analyticsService.getAlumniList({ programme, graduationYear, industrySector }),
      Promise.all([
        analyticsService.getDistinctProgrammes(),
        analyticsService.getDistinctGraduationYears(),
        analyticsService.getIndustrySectors(),
      ]),
    ]);

    res.render("dashboard/alumni", {
      title: "Alumni Directory",
      alumni,
      filters: { programme: programme || "", graduationYear: graduationYear || "", industrySector: industrySector || "" },
      filterOptions: {
        programmes: filterOptions[0],
        graduationYears: filterOptions[1].sort((a, b) => b - a),
        sectors: filterOptions[2].map((s) => s._id),
      },
    });
  } catch (error) {
    next(error);
  }
};

const exportAlumniCsv = async (req, res, next) => {
  try {
    const { programme, graduationYear, industrySector } = req.query;
    const alumni = await analyticsService.getAlumniList({ programme, graduationYear, industrySector });

    const rows = [
      ["Full Name", "Email", "Programme", "Graduation Year", "LinkedIn", "Bio"].join(","),
      ...alumni.map((p) => [
        `"${(p.userId?.fullName || "").replace(/"/g, '""')}"`,
        `"${(p.userId?.email || "").replace(/"/g, '""')}"`,
        `"${(p.programme || "").replace(/"/g, '""')}"`,
        p.graduationYear || "",
        `"${(p.linkedinUrl || "").replace(/"/g, '""')}"`,
        `"${(p.bio || "").replace(/"/g, '""').replace(/\n/g, " ")}"`,
      ].join(",")),
    ];

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=alumni-export.csv");
    res.send(rows.join("\n"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHomePage,
  runWinnerSelectionNow,
  getAnalyticsPage,
  getChartsPage,
  getAlumniPage,
  exportAlumniCsv,
};