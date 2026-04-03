const { validationResult } = require("express-validator");

const handleValidationErrors = (viewName) => {
  return (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render(viewName, {
        title: "Validation Error",
        errors: errors.array(),
        oldInput: req.body,
      });
    }

    next();
  };
};

module.exports = handleValidationErrors;