import "dotenv/config";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

const otpStore = new Map();
const resetTokenStore = new Map();

const OTP_EXPIRY = 5 * 60 * 1000;
const RESET_TOKEN_EXPIRY = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const RESEND_COOLDOWN = 60 * 1000;
const SESSION_EXPIRY = 7 * 24 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = "biking_heros_session";

const hashValue = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const sendOtpEmail = async (email, otp) => {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Biking Heros - Password Reset OTP",
    text: `Your Biking Heros password reset OTP is ${otp}. It expires in 5 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px;">
        <h2>Biking Heros</h2>
        <p>You requested a password reset.</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
};

// LOGIN
export const login = async (req, res) => {
  try {
    const username = String(req.body.username || "")
      .trim()
      .toLowerCase();

    const password = String(req.body.password || "");

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const sessionToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashValue(sessionToken);
    const expiresAt = new Date(Date.now() + SESSION_EXPIRY);

    await prisma.session.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    res.cookie(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return res.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again later.",
    });
  }
};

// CURRENT USER
export const getCurrentUser = async (req, res) => {
  try {
    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated.",
      });
    }

    const tokenHash = hashValue(sessionToken);

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Invalid session.",
      });
    }

    if (session.expiresAt <= new Date()) {
      await prisma.session.delete({
        where: { id: session.id },
      });

      res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: session.user.id,
        fullName: session.user.fullName,
        username: session.user.username,
        email: session.user.email,
        role: session.user.role,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify session.",
    });
  }
};

// LOGOUT
export const logout = async (req, res) => {
  try {
    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

    if (sessionToken) {
      const tokenHash = hashValue(sessionToken);

      await prisma.session.deleteMany({
        where: { tokenHash },
      });
    }

    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log out.",
    });
  }
};

// SIGNUP
export const signup = async (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const username = String(req.body.username || "")
      .trim()
      .toLowerCase();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.email === email
            ? "Email is already registered."
            : "Username is already taken.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        fullName,
        username,
        email,
        passwordHash,
      },
      select: {
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user,
    });
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create account. Please try again later.",
    });
  }
};

// SEND OTP
export const sendOtp = async (req, res) => {
  try {
    const username = String(req.body.username || "")
      .trim()
      .toLowerCase();

    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (!username || !email) {
      return res.status(400).json({
        success: false,
        message: "Username and email address are required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const user = await prisma.user.findFirst({
      where: { username, email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this username and email.",
      });
    }

    const existing = otpStore.get(username);

    if (existing && Date.now() - existing.createdAt < RESEND_COOLDOWN) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    await sendOtpEmail(email, otp);

    otpStore.set(username, {
      email,
      otpHash: hashValue(otp),
      createdAt: Date.now(),
      expiresAt: Date.now() + OTP_EXPIRY,
      attempts: 0,
    });

    resetTokenStore.delete(username);

    return res.json({
      success: true,
      message: "OTP sent successfully. Please check your email.",
    });
  } catch (error) {
    console.error("OTP email error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send OTP. Please try again later.",
    });
  }
};

// VERIFY OTP
export const verifyOtp = (req, res) => {
  const username = String(req.body.username || "")
    .trim()
    .toLowerCase();

  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();

  const otp = String(req.body.otp || "").trim();

  const record = otpStore.get(username);

  if (!record || record.email !== email) {
    return res.status(400).json({
      success: false,
      message: "Please request a new OTP.",
    });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(username);

    return res.status(400).json({
      success: false,
      message: "OTP expired. Please request a new one.",
    });
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    otpStore.delete(username);

    return res.status(429).json({
      success: false,
      message: "Too many attempts. Please request a new OTP.",
    });
  }

  record.attempts += 1;

  if (hashValue(otp) !== record.otpHash) {
    return res.status(400).json({
      success: false,
      message: "Invalid OTP. Please try again.",
    });
  }

  otpStore.delete(username);

  const resetToken = crypto.randomBytes(32).toString("hex");

  resetTokenStore.set(username, {
    email,
    tokenHash: hashValue(resetToken),
    expiresAt: Date.now() + RESET_TOKEN_EXPIRY,
  });

  return res.json({
    success: true,
    resetToken,
    message: "OTP verified successfully.",
  });
};

// COMPLETE PASSWORD RESET
export const completePasswordReset = async (req, res) => {
  try {
    const username = String(req.body.username || "")
      .trim()
      .toLowerCase();

    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const resetToken = String(req.body.resetToken || "").trim();
    const password = String(req.body.password || "");

    if (!username || !email || !resetToken || !password) {
      return res.status(400).json({
        success: false,
        message: "Invalid password reset request.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const record = resetTokenStore.get(username);

    if (!record || record.email !== email) {
      return res.status(400).json({
        success: false,
        message: "Invalid password reset session.",
      });
    }

    if (Date.now() > record.expiresAt) {
      resetTokenStore.delete(username);

      return res.status(400).json({
        success: false,
        message: "Reset session expired. Please start again.",
      });
    }

    const suppliedHash = Buffer.from(hashValue(resetToken), "hex");
    const storedHash = Buffer.from(record.tokenHash, "hex");

    if (!crypto.timingSafeEqual(suppliedHash, storedHash)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset session.",
      });
    }

    const user = await prisma.user.findFirst({
      where: { username, email },
    });

    if (!user) {
      resetTokenStore.delete(username);

      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.session.deleteMany({
        where: { userId: user.id },
      }),
    ]);

    resetTokenStore.delete(username);

    return res.json({
      success: true,
      message: "Password updated successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again later.",
    });
  }
};
