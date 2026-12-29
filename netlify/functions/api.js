import serverless from "serverless-http";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "../../server/routes/authRoutes.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Normalize API paths for Netlify redirects
app.use((req, res, next) => {
  if (req.url === "/api" || req.url.startsWith("/api/")) {
    req.url = req.url.replace(/^\/api(?=\/|$)/, "") || "/";
  }

  next();
});

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Biking Heros API is running",
    environment: process.env.NODE_ENV || "production",
  });
});

// Authentication routes
app.use("/auth", authRoutes);

// API not-found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    path: req.path,
    originalUrl: req.originalUrl,
    url: req.url,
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
