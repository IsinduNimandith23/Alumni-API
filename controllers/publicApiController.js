const { getFeaturedAlumnus } = require("../services/winnerService");
const Degree = require("../models/Degree");
const Certification = require("../models/Certification");
const Licence = require("../models/Licence");
const Course = require("../models/Course");
const Employment = require("../models/Employment");

const getFeaturedAlumnusApi = async (req, res, next) => {
  try {
    const featuredProfile = await getFeaturedAlumnus();

    if (!featuredProfile || !featuredProfile.userId) {
      return res.status(404).json({
        message: "No featured alumnus found for today",
      });
    }

    const profileId = featuredProfile._id;

    const [degrees, certifications, licences, courses, employmentHistory] = await Promise.all([
      Degree.find({ profileId }),
      Certification.find({ profileId }),
      Licence.find({ profileId }),
      Course.find({ profileId }),
      Employment.find({ profileId }),
    ]);

    res.json({
      fullName: featuredProfile.userId.fullName,
      bio: featuredProfile.bio,
      linkedinUrl: featuredProfile.linkedinUrl,
      profileImage: featuredProfile.profileImage,
      degrees,
      certifications,
      licences,
      courses,
      employmentHistory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFeaturedAlumnusApi,
};