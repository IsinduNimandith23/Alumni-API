const { body } = require("express-validator");

const profileValidation = [
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Bio must be less than 2000 characters"),

  body("linkedinUrl")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Enter a valid LinkedIn URL"),

  body("programme").optional().trim(),

  body("graduationYear")
    .optional({ values: "falsy" })
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage("Enter a valid graduation year"),
];

const degreeValidation = [
  body("title").trim().notEmpty().withMessage("Degree title is required"),
  body("universityName").trim().notEmpty().withMessage("University name is required"),
  body("officialUrl").trim().isURL().withMessage("Enter a valid official URL"),
  body("completionDate").notEmpty().withMessage("Completion date is required"),
];

const certificationValidation = [
  body("title").trim().notEmpty().withMessage("Certification title is required"),
  body("provider").trim().notEmpty().withMessage("Provider is required"),
  body("officialUrl").trim().isURL().withMessage("Enter a valid official URL"),
  body("completionDate").notEmpty().withMessage("Completion date is required"),
];

const licenceValidation = [
  body("title").trim().notEmpty().withMessage("Licence title is required"),
  body("awardingBody").trim().notEmpty().withMessage("Awarding body is required"),
  body("officialUrl").trim().isURL().withMessage("Enter a valid official URL"),
  body("completionDate").notEmpty().withMessage("Completion date is required"),
];

const courseValidation = [
  body("title").trim().notEmpty().withMessage("Course title is required"),
  body("provider").trim().notEmpty().withMessage("Provider is required"),
  body("officialUrl").trim().isURL().withMessage("Enter a valid official URL"),
  body("completionDate").notEmpty().withMessage("Completion date is required"),
];

const employmentValidation = [
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
  body("jobTitle").trim().notEmpty().withMessage("Job title is required"),
  body("startDate").notEmpty().withMessage("Start date is required"),
];

module.exports = {
  profileValidation,
  degreeValidation,
  certificationValidation,
  licenceValidation,
  courseValidation,
  employmentValidation,
};