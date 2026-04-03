const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash("error_msg", "Please log in first");
    return res.redirect("/login");
  }
  next();
};

const requireGuest = (req, res, next) => {
  if (req.session.user) {
    req.flash("error_msg", "You are already logged in");
    return res.redirect("/");
  }
  next();
};

module.exports = {
  requireAuth,
  requireGuest,
};