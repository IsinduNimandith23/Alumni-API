const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(err.status || 500).json({
      message: err.message || "Internal Server Error",
    });
  }

  res.status(err.status || 500).render("errors/500", {
    title: "Server Error",
  });
};

module.exports = errorHandler;