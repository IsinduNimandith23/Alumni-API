const { body } = require("express-validator");

const placeBidValidation = [
  body("amount")
    .notEmpty()
    .withMessage("Bid amount is required")
    .isFloat({ gt: 0 })
    .withMessage("Bid amount must be greater than 0"),
];

const increaseBidValidation = [
  body("amount")
    .notEmpty()
    .withMessage("New bid amount is required")
    .isFloat({ gt: 0 })
    .withMessage("New bid amount must be greater than 0"),
];

module.exports = {
  placeBidValidation,
  increaseBidValidation,
};