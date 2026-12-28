import "dotenv/config";

import express from "express";
import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import { renderHtml } from "./html.js";
import authRoutes from "./routes/authRoutes.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const dist = path.join(root, "dist");

const isDev = process.argv.includes("--dev");
const port = Number(process.env.PORT || 3000);

function preparePublicFiles() {
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });

  fs.cpSync(path.join(root, "public"), dist, {
    recursive: true,
  });

  fs.writeFileSync(path.join(dist, "index.html"), renderHtml());
}

const app = express();

app.disable("x-powered-by");

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Biking Heros API is running",
    environment: process.env.NODE_ENV || "development",
  });
});

// API routes
app.use("/api/auth", authRoutes);

// Static frontend files
app.use(
  express.static(dist, {
    extensions: ["html"],
  }),
);

// API not-found handler
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// React Router fallback
app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"));
});

// Centralized error handling
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: "Something went wrong on the server.",
  });
});

// Build frontend and start server
if (isDev) {
  preparePublicFiles();

  const buildContext = await esbuild.context({
    entryPoints: [path.join(root, "app/main.jsx")],
    bundle: true,
    sourcemap: true,
    platform: "browser",
    format: "iife",
    target: ["es2020"],
    jsx: "automatic",
    loader: {
      ".js": "jsx",
      ".jsx": "jsx",
    },
    outfile: path.join(dist, "assets/main.js"),
    logLevel: "info",
  });

  await buildContext.watch();

  console.log("esbuild watch mode enabled.");
} else if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error('Production build not found. Run "npm run build" first.');
  process.exit(1);
}

app.listen(port, () => {
  console.log(
    `BIKING HEROS ${isDev ? "development" : "production"} server running on port ${port}`,
  );
});
