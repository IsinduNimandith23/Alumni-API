const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET,
  // resave: false — do not re-save the session on every request; only save when
  // something actually changed. Avoids unnecessary write load on MongoDB.
  resave: false,
  // saveUninitialized: false — do not create a session for anonymous visitors.
  // Required for GDPR compliance and reduces DB storage for unauthenticated traffic.
  saveUninitialized: false,
  // Persist sessions in MongoDB so they survive server restarts.
  // connect-mongo reuses the existing Mongoose connection automatically.
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI
  }),
  cookie: {
    // httpOnly prevents client-side JavaScript from reading the cookie,
    // mitigating session hijacking via XSS.
    httpOnly: true,
    // secure: true in production forces the cookie over HTTPS only.
    secure: process.env.NODE_ENV === "production",
    // sameSite: lax blocks the cookie from being sent on cross-site POST
    // requests (CSRF protection), while allowing navigation links to work.
    sameSite: "lax",
    // 2-hour session lifetime. Users are prompted to log in again after idle time.
    maxAge: 1000 * 60 * 60 * 2
  }
});

module.exports = sessionMiddleware;
