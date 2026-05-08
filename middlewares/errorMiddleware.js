const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (!res.locals.csrfToken) res.locals.csrfToken = "";

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(err.status || 500).json({
      message: err.message || "Internal Server Error",
    });
  }

  res.status(err.status || 500).render("errors/500", {
    title: "Server Error",
    errorMessage: process.env.NODE_ENV !== "production" ? err.message : null,
  });
};

module.exports = errorHandler;