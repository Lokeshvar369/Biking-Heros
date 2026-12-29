import express from "express";
import { rateLimit } from "express-rate-limit";
import uploadProfileImage from "../middleware/profileUpload.js";
import {
  signup,
  login,
  getCurrentUser,
  logout,
  sendOtp,
  verifyOtp,
  completePasswordReset,
  updateProfile,
  changePassword,
} from "../controllers/authController.js";

const router = express.Router();

// Common rate-limit response
const rateLimitHandler = (req, res) => {
  return res.status(429).json({
    success: false,
    message: "Too many requests. Please try again later.",
  });
};

// Login: 10 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Signup: 5 attempts per hour
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Forgot password: 3 requests per 15 minutes
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// OTP verification: 5 attempts per 15 minutes
const verifyOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Password reset: 5 attempts per 15 minutes
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Public authentication routes
router.post("/login", loginLimiter, login);
router.post("/signup", signupLimiter, signup);
router.post("/forgot-password", forgotPasswordLimiter, sendOtp);
router.post("/verify-otp", verifyOtpLimiter, verifyOtp);
router.post("/complete-reset", passwordResetLimiter, completePasswordReset);
router.put("/change-password", changePassword);
router.put(
  "/profile",
  (req, res, next) => {
    uploadProfileImage.single("profileImage")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message:
            error.code === "LIMIT_FILE_SIZE"
              ? "Profile image must be smaller than 2 MB."
              : error.message,
        });
      }

      next();
    });
  },
  updateProfile,
);

// Session routes
router.get("/me", getCurrentUser);
router.post("/logout", logout);

export default router;
