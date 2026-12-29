import "dotenv/config";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import supabase from "../config/supabase.js";

const OTP_EXPIRY = 5 * 60 * 1000;
const RESET_TOKEN_EXPIRY = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const RESEND_COOLDOWN = 60 * 1000;
const SESSION_EXPIRY = 7 * 24 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = "biking_heros_session";
const PROFILE_BUCKET = process.env.SUPABASE_PROFILE_BUCKET || "profile-images";

const hashValue = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

const compareHashes = (first, second) => {
  const firstBuffer = Buffer.from(first, "hex");
  const secondBuffer = Buffer.from(second, "hex");

  return (
    firstBuffer.length === secondBuffer.length &&
    crypto.timingSafeEqual(firstBuffer, secondBuffer)
  );
};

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

const validateImageSignature = (buffer) => {
  if (!buffer || buffer.length < 12) return false;

  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }

  // PNG
  if (
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return true;
  }

  // WebP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }

  return false;
};

const getProfileImageUrl = (imagePath) => {
  if (!imagePath) return null;

  const { data } = supabase.storage
    .from(PROFILE_BUCKET)
    .getPublicUrl(imagePath);

  return data.publicUrl;
};

const deleteProfileImage = async (imagePath) => {
  if (!imagePath) return;

  const { error } = await supabase.storage
    .from(PROFILE_BUCKET)
    .remove([imagePath]);

  if (error) {
    console.error("Profile image cleanup failed:", error.message);
  }
};

export const updateProfile = async (req, res) => {
  let uploadedImagePath = null;

  try {
    // 1. Validate the existing session
    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Please log in to update your profile.",
      });
    }

    const tokenHash = hashValue(sessionToken);

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session || session.expiresAt <= new Date()) {
      if (session) {
        await prisma.session.deleteMany({
          where: { id: session.id },
        });
      }

      res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again.",
      });
    }

    const currentUser = session.user;

    // 2. Validate editable fields
    const fullName =
      req.body.fullName !== undefined
        ? String(req.body.fullName).trim()
        : currentUser.fullName;

    const username =
      req.body.username !== undefined
        ? String(req.body.username).trim().toLowerCase()
        : currentUser.username;

    if (!fullName || fullName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 1 and 100 characters.",
      });
    }

    if (!/^[a-z0-9_.]{3,30}$/.test(username)) {
      return res.status(400).json({
        success: false,
        message:
          "Username must contain 3-30 characters using letters, numbers, dots or underscores.",
      });
    }

    // 3. Validate uploaded image
    if (req.file && !validateImageSignature(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image file.",
      });
    }

    const removeImage = req.body.removeProfileImage === "true";

    let profileImage = currentUser.profileImage;

    // 4. Upload new profile image
    if (req.file) {
      const extensionMap = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };

      const extension = extensionMap[req.file.mimetype];

      if (!extension) {
        return res.status(400).json({
          success: false,
          message: "Unsupported image format.",
        });
      }

      uploadedImagePath = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PROFILE_BUCKET)
        .upload(uploadedImagePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
          cacheControl: "3600",
        });

      if (uploadError) {
        throw uploadError;
      }

      profileImage = uploadedImagePath;
    } else if (removeImage) {
      profileImage = null;
    }

    // 5. Update database
    const updatedUser = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        fullName,
        username,
        profileImage,
      },
      select: {
        id: true,
        fullName: true,
        username: true,
        email: true,
        role: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // 6. Remove previous image after successful database update
    if (
      currentUser.profileImage &&
      currentUser.profileImage !== profileImage &&
      currentUser.profileImage.startsWith(`${currentUser.id}/`)
    ) {
      await deleteProfileImage(currentUser.profileImage);
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        ...updatedUser,
        profileImage: getProfileImageUrl(updatedUser.profileImage),
      },
    });
  } catch (error) {
    // Clean up newly uploaded image if database update fails
    if (uploadedImagePath) {
      await deleteProfileImage(uploadedImagePath);
    }

    console.error("Profile update error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile. Please try again.",
    });
  }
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
        profileImage: getProfileImageUrl(user.profileImage),
        createdAt: user.createdAt,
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
        profileImage: getProfileImageUrl(session.user.profileImage),
        createdAt: session.user.createdAt,
        updatedAt: session.user.updatedAt,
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

    const existing = await prisma.passwordReset.findUnique({
      where: { userId: user.id },
    });

    const now = new Date();

    if (
      existing?.otpSentAt &&
      now.getTime() - existing.otpSentAt.getTime() < RESEND_COOLDOWN
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    // Send email before storing the new OTP.
    await sendOtpEmail(email, otp);

    await prisma.passwordReset.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        otpHash: hashValue(otp),
        otpExpiresAt: new Date(now.getTime() + OTP_EXPIRY),
        otpAttempts: 0,
        otpSentAt: now,
      },
      update: {
        otpHash: hashValue(otp),
        otpExpiresAt: new Date(now.getTime() + OTP_EXPIRY),
        otpAttempts: 0,
        otpSentAt: now,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
    });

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
export const verifyOtp = async (req, res) => {
  try {
    const username = String(req.body.username || "")
      .trim()
      .toLowerCase();

    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const otp = String(req.body.otp || "").trim();

    if (!username || !email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid verification details.",
      });
    }

    const user = await prisma.user.findFirst({
      where: { username, email },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP verification request.",
      });
    }

    const record = await prisma.passwordReset.findUnique({
      where: { userId: user.id },
    });

    if (!record?.otpHash || !record.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "Please request a new OTP.",
      });
    }

    const now = new Date();

    if (now > record.otpExpiresAt) {
      await prisma.passwordReset.delete({
        where: { userId: user.id },
      });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new one.",
      });
    }

    if (record.otpAttempts >= MAX_OTP_ATTEMPTS) {
      await prisma.passwordReset.delete({
        where: { userId: user.id },
      });

      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please request a new OTP.",
      });
    }

    // Persist the attempt before evaluating the supplied OTP.
    const updatedRecord = await prisma.passwordReset.update({
      where: { userId: user.id },
      data: {
        otpAttempts: { increment: 1 },
      },
    });

    if (!compareHashes(hashValue(otp), record.otpHash)) {
      if (updatedRecord.otpAttempts >= MAX_OTP_ATTEMPTS) {
        await prisma.passwordReset.deleteMany({
          where: { userId: user.id },
        });

        return res.status(429).json({
          success: false,
          message: "Too many attempts. Please request a new OTP.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    await prisma.passwordReset.update({
      where: { userId: user.id },
      data: {
        otpHash: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        resetTokenHash: hashValue(resetToken),
        resetTokenExpiresAt: new Date(Date.now() + RESET_TOKEN_EXPIRY),
      },
    });

    return res.json({
      success: true,
      resetToken,
      message: "OTP verified successfully.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP. Please try again later.",
    });
  }
};

// Update Passwrod
const updateUserPassword = async ({
  userId,
  password,
  keepSessionTokenHash = null,
  clearPasswordReset = false,
}) => {
  const passwordHash = await bcrypt.hash(password, 12);

  const operations = [
    prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    }),

    prisma.session.deleteMany({
      where: {
        userId,
        ...(keepSessionTokenHash
          ? { tokenHash: { not: keepSessionTokenHash } }
          : {}),
      },
    }),
  ];

  if (clearPasswordReset) {
    operations.push(
      prisma.passwordReset.deleteMany({
        where: { userId },
      }),
    );
  }

  await prisma.$transaction(operations);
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

    const user = await prisma.user.findFirst({
      where: { username, email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const record = await prisma.passwordReset.findUnique({
      where: { userId: user.id },
    });

    if (!record?.resetTokenHash || !record.resetTokenExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "Invalid password reset session.",
      });
    }

    if (new Date() > record.resetTokenExpiresAt) {
      await prisma.passwordReset.deleteMany({
        where: { userId: user.id },
      });

      return res.status(400).json({
        success: false,
        message: "Reset session expired. Please start again.",
      });
    }

    if (!compareHashes(hashValue(resetToken), record.resetTokenHash)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset session.",
      });
    }

    await updateUserPassword({
      userId: user.id,
      password,
      clearPasswordReset: true,
    });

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

// Update / Change Password
export const changePassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Please log in to change your password.",
      });
    }

    const tokenHash = hashValue(sessionToken);

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session || session.expiresAt <= new Date()) {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      session.user.passwordHash,
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      session.user.passwordHash,
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
    }

    await updateUserPassword({
      userId: session.userId,
      password: newPassword,
      keepSessionTokenHash: tokenHash,
    });

    return res.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update password. Please try again later.",
    });
  }
};
