import express from "express";
import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHtml } from "./html.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const isDev = process.argv.includes("--dev");
const port = Number(process.env.PORT || 3000);

function preparePublicFiles() {
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
  fs.cpSync(path.join(root, "public"), dist, { recursive: true });
  fs.writeFileSync(path.join(dist, "index.html"), renderHtml());
}

const app = express();
app.disable("x-powered-by");
app.use(express.static(dist, { extensions: ["html"] }));
app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"));
});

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
    loader: { ".js": "jsx", ".jsx": "jsx" },
    outfile: path.join(dist, "assets/main.js"),
    logLevel: "info",
  });
  await buildContext.watch();
  console.log(
    "esbuild watch mode enabled. JSX changes will be rebuilt automatically.",
  );
} else if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error('Production build not found. Run "npm run build" first.');
  process.exit(1);
}

app.listen(port, () => {
  console.log(
    `BIKING HEROS ${isDev ? "development" : "production"} server running at http://localhost:${port}`,
  );
});
