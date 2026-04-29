const Profile = require("../models/Profile");
const Employment = require("../models/Employment");
const Certification = require("../models/Certification");

exports.getOverview = async () => {
  const [
    totalAlumni,
    totalCertifications,
    totalEmploymentRecords,
    featuredAlumni
  ] = await Promise.all([
    Profile.countDocuments(),
    Certification.countDocuments(),
    Employment.countDocuments(),
    Profile.countDocuments({ isFeaturedToday: true })
  ]);

  return {
    totalAlumni,
    totalCertifications,
    totalEmploymentRecords,
    featuredAlumni
  };
};

exports.getTopJobTitles = async () => {
  return Employment.aggregate([
    {
      $group: {
        _id: "$jobTitle",
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);
};

exports.getTopEmployers = async () => {
  return Employment.aggregate([
    {
      $group: {
        _id: "$companyName",
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);
};

exports.getTopCertifications = async () => {
  return Certification.aggregate([
    {
      $group: {
        _id: "$title",
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);
};

exports.getTopCertificationProviders = async () => {
  return Certification.aggregate([
    {
      $group: {
        _id: "$provider",
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);
};

exports.getCertificationTrends = async () => {
  return Certification.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$completionDate" },
          month: { $month: "$completionDate" }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1
      }
    }
  ]);
};

exports.getAlumniList = async () => {
  return Profile.find()
    .populate("userId", "fullName email")
    .sort({ createdAt: -1 })
    .lean();
};