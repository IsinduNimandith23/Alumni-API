const express = require("express");
const router = express.Router();

const authController = require("../../controllers/authController");
const { registerValidation, loginValidation, forgotPasswordValidation, resetPasswordValidation } = require("../../validators/authValidators");
const handleValidationErrors = require("../../middlewares/validateMiddleware");
const { requireAuth, requireGuest } = require("../../middlewares/authMiddleware");
const { authLimiter } = require("../../middlewares/rateLimitMiddleware");

router.get("/register", requireGuest, authController.getRegisterPage);
router.post(
  "/register",
  authLimiter,
  requireGuest,
  registerValidation,
  handleValidationErrors("auth/register"),
  authController.registerUser
);

router.get("/login", requireGuest, authController.getLoginPage);
router.post(
  "/login",
  authLimiter,
  requireGuest,
  loginValidation,
  handleValidationErrors("auth/login"),
  authController.loginUser
);

router.get("/forgot-password", requireGuest, authController.getForgotPasswordPage);

router.post(
  "/forgot-password",
  authLimiter,
  requireGuest,
  forgotPasswordValidation,
  handleValidationErrors("auth/forgot-password", "Forgot Password"),
  authController.forgotPassword
);

router.get("/reset-password/:token", requireGuest, authController.getResetPasswordPage);

router.post(
  "/reset-password/:token",
  authLimiter,
  requireGuest,
  resetPasswordValidation,
  handleValidationErrors("auth/reset-password", "Reset Password"),
  authController.resetPassword
);

router.get("/verify-email/:token", authController.verifyEmail);

router.post("/logout", requireAuth, authController.logoutUser);

module.exports = router;