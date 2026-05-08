const Profile = require("../models/Profile");
const Employment = require("../models/Employment");
const Certification = require("../models/Certification");
const Course = require("../models/Course");

/**
 * Resolves an optional filter object into an array of matching profileIds.
 * Returns null when no filter is active so callers can skip the $in stage entirely
 * (an unfiltered $in: [] would match nothing, not everything).
 */
const getFilteredProfileIds = async (filters = {}) => {
  if (!filters.programme && !filters.graduationYear) return null;
  const query = {};
  if (filters.programme) query.programme = filters.programme;
  if (filters.graduationYear) query.graduationYear = Number(filters.graduationYear);
  const profiles = await Profile.find(query).select("_id").lean();
  return profiles.map((p) => p._id);
};

/**
 * Builds the $match stage for sub-collection aggregations.
 * When profileIds is null (no filter) an empty object matches all documents.
 */
const profileMatch = (profileIds) =>
  profileIds ? { profileId: { $in: profileIds } } : {};

// ── Overview ─────────────────────────────────────────────────────────────────

exports.getOverview = async () => {
  // Run four count queries in parallel to avoid sequential round trips.
  const [totalAlumni, totalCertifications, totalEmploymentRecords, featuredAlumni] =
    await Promise.all([
      Profile.countDocuments(),
      Certification.countDocuments(),
      Employment.countDocuments(),
      Profile.countDocuments({ isFeaturedToday: true }),
    ]);

  return { totalAlumni, totalCertifications, totalEmploymentRecords, featuredAlumni };
};

// ── Employment aggregations ───────────────────────────────────────────────────

exports.getTopJobTitles = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  // Group all employment records by jobTitle, count occurrences, return top 10.
  return Employment.aggregate([
    { $match: profileMatch(profileIds) },
    { $group: { _id: "$jobTitle", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
};

exports.getTopEmployers = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  return Employment.aggregate([
    { $match: profileMatch(profileIds) },
    { $group: { _id: "$companyName", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
};

exports.getIndustrySectors = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  // Exclude blank industrySector values left by alumni who haven't filled this field.
  const match = { industrySector: { $ne: "" }, ...profileMatch(profileIds) };
  return Employment.aggregate([
    { $match: match },
    { $group: { _id: "$industrySector", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 12 },
  ]);
};

exports.getGeographicDistribution = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  const match = { location: { $ne: "" }, ...profileMatch(profileIds) };
  return Employment.aggregate([
    { $match: match },
    { $group: { _id: "$location", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 },
  ]);
};

// ── Certification aggregations ────────────────────────────────────────────────

exports.getTopCertifications = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  return Certification.aggregate([
    { $match: profileMatch(profileIds) },
    { $group: { _id: "$title", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
};

exports.getTopCertificationProviders = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  return Certification.aggregate([
    { $match: profileMatch(profileIds) },
    { $group: { _id: "$provider", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
};

exports.getCertificationTrends = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  // Extract year and month from completionDate and group by both fields together
  // so each bucket represents one calendar month (e.g. 2024-03).
  return Certification.aggregate([
    { $match: profileMatch(profileIds) },
    {
      $group: {
        _id: {
          year: { $year: "$completionDate" },
          month: { $month: "$completionDate" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);
};

// ── Curriculum Skills Gap ─────────────────────────────────────────────────────

/**
 * Identifies skills alumni independently acquired post-graduation by merging
 * certification titles and course titles into a single ranked list.
 * A high count for a skill signals it is NOT in the curriculum but graduates
 * need it — a direct curriculum gap indicator for university planning.
 */
exports.getSkillsGap = async (filters = {}) => {
  const profileIds = await getFilteredProfileIds(filters);
  const match = profileMatch(profileIds);

  // Fetch both collections in parallel then merge in memory.
  // Doing this in JS rather than a $unionWith avoids MongoDB version constraints.
  const [certs, courses] = await Promise.all([
    Certification.aggregate([{ $match: match }, { $group: { _id: "$title", count: { $sum: 1 } } }]),
    Course.aggregate([{ $match: match }, { $group: { _id: "$title", count: { $sum: 1 } } }]),
  ]);

  // Accumulate counts by skill name so the same skill appearing in both
  // certifications and courses is counted as one combined entry.
  const merged = {};
  [...certs, ...courses].forEach(({ _id, count }) => {
    merged[_id] = (merged[_id] || 0) + count;
  });

  return Object.entries(merged)
    .map(([skill, count]) => ({ _id: skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
};

// ── Alumni list (web dashboard) ───────────────────────────────────────────────

exports.getAlumniList = async (filters = {}) => {
  const profileQuery = {};
  if (filters.programme) profileQuery.programme = filters.programme;
  if (filters.graduationYear) profileQuery.graduationYear = Number(filters.graduationYear);

  let profiles = await Profile.find(profileQuery)
    .populate("userId", "fullName email")
    .sort({ createdAt: -1 })
    .lean();

  // industrySector lives on Employment, not Profile, so filter in JS after
  // the initial query rather than adding a $lookup aggregation stage.
  if (filters.industrySector) {
    const matchingProfileIds = await Employment.distinct("profileId", {
      industrySector: { $regex: filters.industrySector, $options: "i" },
    });
    const idSet = new Set(matchingProfileIds.map((id) => id.toString()));
    profiles = profiles.filter((p) => idSet.has(p._id.toString()));
  }

  return profiles;
};

// ── Filter option helpers ─────────────────────────────────────────────────────

exports.getDistinctProgrammes = async () =>
  Profile.distinct("programme", { programme: { $ne: "" } });

exports.getDistinctGraduationYears = async () =>
  Profile.distinct("graduationYear", { graduationYear: { $ne: null } });
