const bcrypt = require("bcrypt");
const User = require("../models/User");
const VerificationToken = require("../models/VerificationToken");
const { generateRawToken, hashToken } = require("../utils/token");
// const { sendVerificationEmail } = require("../services/emailService");
const PasswordResetToken = require("../models/PasswordResetToken");
const { sendVerificationEmail, sendPasswordResetEmail } = require("../services/emailService");

const saltRounds = 12;

const getRegisterPage = (req, res) => {
  res.render("auth/register", {
    title: "Register",
    errors: [],
    oldInput: {},
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).render("auth/register", {
        title: "Register",
        errors: [{ msg: "An account with this email already exists" }],
        oldInput: req.body,
      });
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      passwordHash,
      isVerified: false,
    });

    const rawToken = generateRawToken();
    const tokenHash = hashToken(rawToken);

    await VerificationToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    });

    const verifyUrl = `${process.env.BASE_URL}/verify-email/${rawToken}`;
    await sendVerificationEmail(user.email, verifyUrl);

    req.flash("success_msg", "Registration successful. Please check your email to verify your account.");
    res.redirect("/login");
  } catch (error) {
    next(error);
  }
};

const getLoginPage = (req, res) => {
  res.render("auth/login", {
    title: "Login",
    errors: [],
    oldInput: {},
  });
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).render("auth/login", {
        title: "Login",
        errors: [{ msg: "Invalid email or password" }],
        oldInput: req.body,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(401).render("auth/login", {
        title: "Login",
        errors: [{ msg: "Invalid email or password" }],
        oldInput: req.body,
      });
    }

    if (!user.isVerified) {
      return res.status(403).render("auth/login", {
        title: "Login",
        errors: [{ msg: "Please verify your email before logging in" }],
        oldInput: req.body,
      });
    }

    req.session.user = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    };

    user.lastLoginAt = new Date();
    await user.save();

    req.flash("success_msg", "Logged in successfully");
    res.redirect("/");
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    const tokenHash = hashToken(rawToken);

    const storedToken = await VerificationToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!storedToken) {
      return res.status(400).render("auth/verify-email-result", {
        title: "Verification Failed",
        success: false,
        message: "Verification link is invalid or has expired.",
      });
    }

    const user = await User.findById(storedToken.userId);

    if (!user) {
      return res.status(404).render("auth/verify-email-result", {
        title: "Verification Failed",
        success: false,
        message: "User not found.",
      });
    }

    user.isVerified = true;
    await user.save();

    storedToken.usedAt = new Date();
    await storedToken.save();

    return res.render("auth/verify-email-result", {
      title: "Email Verified",
      success: true,
      message: "Your email has been verified successfully. You can now log in.",
    });
  } catch (error) {
    next(error);
  }
};

const getForgotPasswordPage = (req, res) => {
  res.render("auth/forgot-password", {
    title: "Forgot Password",
    errors: [],
    oldInput: {},
  });
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (user) {
      const rawToken = generateRawToken();
      const tokenHash = hashToken(rawToken);

      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      });

      const resetUrl = `${process.env.BASE_URL}/reset-password/${rawToken}`;
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    req.flash(
      "success_msg",
      "If an account with that email exists, a password reset link has been generated."
    );
    res.redirect("/login");
  } catch (error) {
    next(error);
  }
};

const getResetPasswordPage = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    const tokenHash = hashToken(rawToken);

    const storedToken = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!storedToken) {
      return res.status(400).render("auth/reset-password", {
        title: "Reset Password",
        errors: [{ msg: "Reset link is invalid or has expired" }],
        oldInput: {},
        token: null,
      });
    }

    res.render("auth/reset-password", {
      title: "Reset Password",
      errors: [],
      oldInput: {},
      token: rawToken,
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    const tokenHash = hashToken(rawToken);
    const { password } = req.body;

    const storedToken = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!storedToken) {
      return res.status(400).render("auth/reset-password", {
        title: "Reset Password",
        errors: [{ msg: "Reset link is invalid or has expired" }],
        oldInput: {},
        token: null,
      });
    }

    const user = await User.findById(storedToken.userId);

    if (!user) {
      return res.status(404).render("auth/reset-password", {
        title: "Reset Password",
        errors: [{ msg: "User not found" }],
        oldInput: {},
        token: null,
      });
    }

    user.passwordHash = await bcrypt.hash(password, saltRounds);
    await user.save();

    storedToken.usedAt = new Date();
    await storedToken.save();

    req.flash("success_msg", "Password reset successful. You can now log in.");
    res.redirect("/login");
  } catch (error) {
    next(error);
  }
};

const logoutUser = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
};

module.exports = {
  getRegisterPage,
  registerUser,
  getLoginPage,
  loginUser,
  verifyEmail,
  logoutUser,
  getForgotPasswordPage,
  forgotPassword,
  getResetPasswordPage,
  resetPassword,
};