import prisma from "../config/prisma.js";
import crypto from "node:crypto";

const SESSION_COOKIE_NAME = "biking_heros_session";

const hashValue = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

export const requireAuth = async (req, res, next) => {
  try {
    const sessionToken = req.cookies?.[SESSION_COOKIE_NAME];

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const tokenHash = hashValue(sessionToken);

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session || session.expiresAt <= new Date()) {
      if (session) {
        await prisma.session.delete({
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
        message: "Session expired. Please log in again.",
      });
    }

    req.user = {
      id: session.user.id,
      fullName: session.user.fullName,
      username: session.user.username,
      email: session.user.email,
      role: session.user.role,
    };

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication verification failed.",
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required.",
    });
  }

  next();
};
