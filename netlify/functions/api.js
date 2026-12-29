import serverless from "serverless-http";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "../../server/routes/authRoutes.js";

const app = express();

app.disable("x-powered-by");

// Trust the immediate proxy (Netlify)
app.set("trust proxy", 1);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Biking Heros API is running",
    environment: process.env.NODE_ENV || "production",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// API not-found handler
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: "Something went wrong on the server.",
  });
});

export const handler = serverless(app, {
  basePath: "/.netlify/functions/api",
});
