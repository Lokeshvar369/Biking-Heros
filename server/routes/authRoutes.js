import express from "express";
import {
  signup,
  login,
  getCurrentUser,
  logout,
  sendOtp,
  verifyOtp,
  completePasswordReset,
} from "../controllers/authController.js";

const router = express.Router();

router.get("/me", getCurrentUser);
router.post("/login", login);
router.post("/logout", logout);
router.post("/signup", signup);
router.post("/forgot-password", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/complete-reset", completePasswordReset);

export default router;
