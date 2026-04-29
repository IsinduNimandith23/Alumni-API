const express = require("express");
const path = require("path");
const morgan = require("morgan");
const flash = require("connect-flash");
const methodOverride = require("method-override");
const expressLayouts = require("express-ejs-layouts");
const helmet = require("helmet");
const authRoutes = require("./routes/web/authRoutes");
const profileRoutes = require("./routes/web/profileRoutes");
const biddingRoutes = require("./routes/web/biddingRoutes");
const dashboardRoutes = require("./routes/web/dashboardRoutes");
const developerRoutes = require("./routes/web/developerRoutes");
const adminRoutes = require("./routes/web/adminRoutes");
const publicApiRoutes = require("./routes/api/publicApiRoutes");
const analyticsRoutes = require("./routes/api/analyticsRoutes");
const csrf = require("csurf");
const cors = require("cors");
const errorHandler = require("./middlewares/errorMiddleware");


const sessionMiddleware = require("./config/session");
const setupSwagger = require("./config/swagger");

const app = express(); 

const csrfProtection = csrf();

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Layouts
app.use(expressLayouts);
app.set("layout", "layouts/main");

// Security
app.use(helmet({
  contentSecurityPolicy: false
}));

// Parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override
app.use(methodOverride("_method"));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Logging
app.use(morgan("dev"));

// Sessions + flash
app.use(sessionMiddleware);
app.use(flash());

// Global template vars
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  next();
});

app.use(
  "/api/v1",
  cors({
    origin: true,
    credentials: false,
  }),
  publicApiRoutes
);

app.use(csrfProtection);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.csrfToken = req.csrfToken();
  next();
});

app.use("/", dashboardRoutes);
app.use("/", authRoutes);
app.use("/", profileRoutes);
app.use("/", biddingRoutes);
app.use("/", developerRoutes);
app.use("/", adminRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

setupSwagger(app);

// 404
app.use((req, res) => {
  res.status(404).render("errors/404", { title: "Page Not Found" });
});

// 500
app.use(errorHandler);

module.exports = app;