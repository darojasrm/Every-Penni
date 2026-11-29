import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import expensesRoutes from "./src/routes/expenses.js";
import authRoutes from "./src/routes/auth.js";
import categoriesRoutes from "./src/routes/categories.js";
import budgetRoutes from "./src/routes/budgets.js";
import incomesRoutes from "./src/routes/incomes.js";
import profileRoutes from "./src/routes/profile.js";
import taxRoutes from "./src/routes/tax.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Refusing to start.");
  process.exit(1);
}

const app = express();

// Render (and most hosts) sit behind one proxy; needed so req.ip is the real
// client IP for the login rate limiter.
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Comma-separated list in CORS_ORIGINS overrides the defaults.
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "https://every-penni.vercel.app"];

// Vercel preview deployments of this project, e.g.
// https://every-penni-git-<branch>-daniel-alberto-rojas-barcos-projects.vercel.app
// The URL changes per branch/deploy, so match the pattern. The team-slug suffix
// belongs to this Vercel account, so other people's deployments can't match.
// Set CORS_ALLOW_VERCEL_PREVIEWS=false to turn it off.
const vercelPreviewOrigin =
  /^https:\/\/every-penni-[a-z0-9-]+-daniel-alberto-rojas-barcos-projects\.vercel\.app$/;
const allowVercelPreviews = process.env.CORS_ALLOW_VERCEL_PREVIEWS !== "false";

const isAllowedOrigin = (origin) =>
  allowedOrigins.includes(origin) ||
  (allowVercelPreviews && vercelPreviewOrigin.test(origin));

// MIDDLEWARE
app.use(
  cors({
    origin: (origin, callback) => {
      // Requests without Origin (curl, health checks) are allowed; auth still applies.
      if (!origin || isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  }),
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ROUTES
app.use("/expenses", expensesRoutes);
app.use("/auth", authRoutes);
app.use("/categories", categoriesRoutes);
app.use("/budgets", budgetRoutes);
app.use("/incomes", incomesRoutes);
app.use("/profile", profileRoutes);
app.use("/tax", taxRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Last-resort error handler (bad JSON body, unexpected errors).
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
