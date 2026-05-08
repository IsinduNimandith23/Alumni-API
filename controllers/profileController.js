const Profile = require("../models/Profile");
const Degree = require("../models/Degree");
const Certification = require("../models/Certification");
const Licence = require("../models/Licence");
const Course = require("../models/Course");
const Employment = require("../models/Employment");

const getOrCreateProfile = async (userId) => {
  let profile = await Profile.findOne({ userId });

  if (!profile) {
    profile = await Profile.create({ userId });
  }

  return profile;
};

/**
 * Returns a completion object with individual item flags and an overall percentage.
 * Used to display "Profile Completion Status" as required by the spec.
 */
const getProfileCompletion = (profile, degrees, certifications, licences, courses, employmentHistory) => {
  const items = [
    { label: "Profile photo",       done: !!profile.profileImage },
    { label: "Bio",                 done: !!profile.bio },
    { label: "LinkedIn URL",        done: !!profile.linkedinUrl },
    { label: "Programme",           done: !!profile.programme },
    { label: "Graduation year",     done: !!profile.graduationYear },
    { label: "At least one degree", done: degrees.length > 0 },
    { label: "Employment history",  done: employmentHistory.length > 0 },
  ];

  const completed = items.filter((i) => i.done).length;
  const percentage = Math.round((completed / items.length) * 100);

  return { items, completed, total: items.length, percentage };
};

const getProfilePage = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    const [degrees, certifications, licences, courses, employmentHistory] = await Promise.all([
      Degree.find({ profileId: profile._id }).sort({ completionDate: -1 }),
      Certification.find({ profileId: profile._id }).sort({ completionDate: -1 }),
      Licence.find({ profileId: profile._id }).sort({ completionDate: -1 }),
      Course.find({ profileId: profile._id }).sort({ completionDate: -1 }),
      Employment.find({ profileId: profile._id }).sort({ startDate: -1 }),
    ]);

    const completion = getProfileCompletion(profile, degrees, certifications, licences, courses, employmentHistory);

    res.render("profile/view", {
      title: "My Profile",
      profile,
      degrees,
      certifications,
      licences,
      courses,
      employmentHistory,
      completion,
    });
  } catch (error) {
    next(error);
  }
};

const getEditProfileLocals = async (req) => {
  const profile = await getOrCreateProfile(req.session.user.id);

  const [degrees, certifications, licences, courses, employmentHistory] = await Promise.all([
    Degree.find({ profileId: profile._id }).sort({ completionDate: -1 }),
    Certification.find({ profileId: profile._id }).sort({ completionDate: -1 }),
    Licence.find({ profileId: profile._id }).sort({ completionDate: -1 }),
    Course.find({ profileId: profile._id }).sort({ completionDate: -1 }),
    Employment.find({ profileId: profile._id }).sort({ startDate: -1 }),
  ]);

  return { title: "Edit Profile", profile, degrees, certifications, licences, courses, employmentHistory };
};

const getEditProfilePage = async (req, res, next) => {
  try {
    const locals = await getEditProfileLocals(req);

    res.render("profile/edit", {
      ...locals,
      errors: [],
      oldInput: {},
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    profile.bio = req.body.bio || "";
    profile.linkedinUrl = req.body.linkedinUrl || "";
    profile.programme = req.body.programme || "";
    profile.graduationYear = req.body.graduationYear ? parseInt(req.body.graduationYear, 10) : null;

    await profile.save();

    req.flash("success_msg", "Profile updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const addDegree = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    await Degree.create({
      profileId: profile._id,
      title: req.body.title,
      universityName: req.body.universityName,
      officialUrl: req.body.officialUrl,
      completionDate: req.body.completionDate,
    });

    req.flash("success_msg", "Degree added successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const addCertification = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    await Certification.create({
      profileId: profile._id,
      title: req.body.title,
      provider: req.body.provider,
      officialUrl: req.body.officialUrl,
      completionDate: req.body.completionDate,
    });

    req.flash("success_msg", "Certification added successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const addLicence = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    await Licence.create({
      profileId: profile._id,
      title: req.body.title,
      awardingBody: req.body.awardingBody,
      officialUrl: req.body.officialUrl,
      completionDate: req.body.completionDate,
    });

    req.flash("success_msg", "Licence added successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const addCourse = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    await Course.create({
      profileId: profile._id,
      title: req.body.title,
      provider: req.body.provider,
      officialUrl: req.body.officialUrl,
      completionDate: req.body.completionDate,
    });

    req.flash("success_msg", "Course added successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const addEmployment = async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.session.user.id);

    await Employment.create({
      profileId: profile._id,
      companyName: req.body.companyName,
      jobTitle: req.body.jobTitle,
      startDate: req.body.startDate,
      endDate: req.body.endDate || null,
      description: req.body.description || "",
      industrySector: req.body.industrySector || "",
      location: req.body.location || "",
    });

    req.flash("success_msg", "Employment history added successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const updateDegree = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const degree = await Degree.findOne({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!degree) {
      req.flash("error_msg", "Degree not found");
      return res.redirect("/profile");
    }

    degree.title = req.body.title;
    degree.universityName = req.body.universityName;
    degree.officialUrl = req.body.officialUrl;
    degree.completionDate = req.body.completionDate;

    await degree.save();

    req.flash("success_msg", "Degree updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const deleteDegree = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const deleted = await Degree.findOneAndDelete({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!deleted) {
      req.flash("error_msg", "Degree not found");
      return res.redirect("/profile");
    }

    req.flash("success_msg", "Degree deleted successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const updateCertification = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const item = await Certification.findOne({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!item) {
      req.flash("error_msg", "Certification not found");
      return res.redirect("/profile");
    }

    item.title = req.body.title;
    item.provider = req.body.provider;
    item.officialUrl = req.body.officialUrl;
    item.completionDate = req.body.completionDate;

    await item.save();

    req.flash("success_msg", "Certification updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const deleteCertification = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const deleted = await Certification.findOneAndDelete({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!deleted) {
      req.flash("error_msg", "Certification not found");
      return res.redirect("/profile");
    }

    req.flash("success_msg", "Certification deleted successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const updateLicence = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const item = await Licence.findOne({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!item) {
      req.flash("error_msg", "Licence not found");
      return res.redirect("/profile");
    }

    item.title = req.body.title;
    item.awardingBody = req.body.awardingBody;
    item.officialUrl = req.body.officialUrl;
    item.completionDate = req.body.completionDate;

    await item.save();

    req.flash("success_msg", "Licence updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const deleteLicence = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const deleted = await Licence.findOneAndDelete({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!deleted) {
      req.flash("error_msg", "Licence not found");
      return res.redirect("/profile");
    }

    req.flash("success_msg", "Licence deleted successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const item = await Course.findOne({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!item) {
      req.flash("error_msg", "Course not found");
      return res.redirect("/profile");
    }

    item.title = req.body.title;
    item.provider = req.body.provider;
    item.officialUrl = req.body.officialUrl;
    item.completionDate = req.body.completionDate;

    await item.save();

    req.flash("success_msg", "Course updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const deleted = await Course.findOneAndDelete({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!deleted) {
      req.flash("error_msg", "Course not found");
      return res.redirect("/profile");
    }

    req.flash("success_msg", "Course deleted successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const updateEmployment = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const item = await Employment.findOne({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!item) {
      req.flash("error_msg", "Employment record not found");
      return res.redirect("/profile");
    }

    item.companyName = req.body.companyName;
    item.jobTitle = req.body.jobTitle;
    item.startDate = req.body.startDate;
    item.endDate = req.body.endDate || null;
    item.description = req.body.description || "";
    item.industrySector = req.body.industrySector || "";
    item.location = req.body.location || "";

    await item.save();

    req.flash("success_msg", "Employment updated successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const deleteEmployment = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.session.user.id });
    if (!profile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/profile");
    }

    const deleted = await Employment.findOneAndDelete({
      _id: req.params.id,
      profileId: profile._id,
    });

    if (!deleted) {
      req.flash("error_msg", "Employment record not found");
      return res.redirect("/profile");
    }

    req.flash("success_msg", "Employment deleted successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      req.flash("error_msg", "Please choose an image to upload");
      return res.redirect("/profile/edit");
    }

    await Profile.findOneAndUpdate(
      { userId: req.session.user.id },
      { $set: { profileImage: `/uploads/${req.file.filename}` } },
      { upsert: true }
    );

    req.flash("success_msg", "Profile image uploaded successfully");
    res.redirect("/profile");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfilePage,
  getEditProfilePage,
  getEditProfileLocals,
  updateProfile,
  uploadProfileImage,

  addDegree,
  addCertification,
  addLicence,
  addCourse,
  addEmployment,
  updateDegree,
  deleteDegree,
  updateCertification,
  deleteCertification,
  updateLicence,
  deleteLicence,
  updateCourse,
  deleteCourse,
  updateEmployment,
  deleteEmployment,
};