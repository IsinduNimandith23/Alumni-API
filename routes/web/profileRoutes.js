const express = require("express");
const router = express.Router();

const profileController = require("../../controllers/profileController");
const { getEditProfileLocals } = require("../../controllers/profileController");
const { requireAuth } = require("../../middlewares/authMiddleware");
const handleValidationErrors = require("../../middlewares/validateMiddleware");
const {
  profileValidation,
  degreeValidation,
  certificationValidation,
  licenceValidation,
  courseValidation,
  employmentValidation,
} = require("../../validators/profileValidators");
const upload = require("../../config/upload");

router.get("/profile", requireAuth, profileController.getProfilePage);
router.get("/profile/edit", requireAuth, profileController.getEditProfilePage);

router.post(
  "/profile/edit",
  requireAuth,
  profileValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.updateProfile
);

router.post(
  "/profile/upload-image",
  requireAuth,
  upload.single("profileImage"),
  profileController.uploadProfileImage
);

router.post(
  "/profile/degrees",
  requireAuth,
  degreeValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.addDegree
);

router.post(
  "/profile/certifications",
  requireAuth,
  certificationValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.addCertification
);

router.post(
  "/profile/licences",
  requireAuth,
  licenceValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.addLicence
);

router.post(
  "/profile/courses",
  requireAuth,
  courseValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.addCourse
);

router.post(
  "/profile/employment",
  requireAuth,
  employmentValidation,
  handleValidationErrors("profile/edit", getEditProfileLocals),
  profileController.addEmployment
);

router.post("/profile/degrees/:id/update", requireAuth, profileController.updateDegree);
router.post("/profile/degrees/:id/delete", requireAuth, profileController.deleteDegree);

router.post("/profile/certifications/:id/update", requireAuth, profileController.updateCertification);
router.post("/profile/certifications/:id/delete", requireAuth, profileController.deleteCertification);

router.post("/profile/licences/:id/update", requireAuth, profileController.updateLicence);
router.post("/profile/licences/:id/delete", requireAuth, profileController.deleteLicence);

router.post("/profile/courses/:id/update", requireAuth, profileController.updateCourse);
router.post("/profile/courses/:id/delete", requireAuth, profileController.deleteCourse);

router.post("/profile/employment/:id/update", requireAuth, profileController.updateEmployment);
router.post("/profile/employment/:id/delete", requireAuth, profileController.deleteEmployment);

module.exports = router;