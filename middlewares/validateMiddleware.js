const { validationResult } = require("express-validator");

const handleValidationErrors = (viewName, getLocals) => {
  return async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const extra = typeof getLocals === "function" ? await getLocals(req) : {};
      return res.status(400).render(viewName, {
        title: "Validation Error",
        errors: errors.array(),
        oldInput: req.body,
        ...extra,
      });
    }

    next();
  };
};

module.exports = handleValidationErrors;