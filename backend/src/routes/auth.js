import express from "express";
import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { rateLimit } from "../middleware/rateLimit.js";
import { isValidDate, isValidEmail } from "../utils/validate.js";
import {
  createDemoAccount,
  deleteExpiredDemoAccounts,
} from "../demo/createDemoAccount.js";

dotenv.config();
const router = express.Router();
const SALT_ROUNDS = 10;
const PASSWORD_MIN = 6;
// bcrypt only uses the first 72 bytes; reject longer input instead of silently truncating.
const PASSWORD_MAX = 72;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
// Date of the terms of use and privacy policy shown at sign-up. Change it
// whenever those pages change, so each account records which version it accepted.
const TERMS_VERSION = "2026-11-29";

// 10 attempts per 15 minutes per IP on login/register.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many attempts. Please wait a few minutes and try again.",
});

// 5 demo accounts per hour per IP, so the demo can't be used to fill the database.
const demoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many demo accounts from this connection. Please try again in an hour.",
});

// The visitor's own date (YYYY-MM-DD), so demo data isn't dated "tomorrow" when
// the server's UTC clock has already passed midnight. Only trusted within a day
// of the server's date; otherwise the server's date is used.
const demoToday = (value) => {
  const now = new Date();
  if (!isValidDate(value)) return now;
  const [y, m, d] = value.split("-").map(Number);
  const local = new Date(y, m - 1, d);
  return Math.abs(local - now) <= 36 * 60 * 60 * 1000 ? local : now;
};

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

// REGISTER
router.post("/register", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const { password, accept_terms } = req.body ?? {};

    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    if (accept_terms !== true) {
      return res
        .status(400)
        .json({ error: "Please accept the terms of use and privacy policy to create an account." });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Please enter a valid email." });
    }

    if (
      typeof password !== "string" ||
      password.length < PASSWORD_MIN ||
      Buffer.byteLength(password) > PASSWORD_MAX
    ) {
      return res.status(400).json({
        error: `Password must be between ${PASSWORD_MIN} and ${PASSWORD_MAX} characters long.`,
      });
    }

    // Older accounts may have been stored with mixed case ("Ana@Mail.com").
    const existing = await pool.query(
      "SELECT 1 FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [email],
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    // ON CONFLICT avoids a race between "check exists" and "insert".
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, terms_accepted_at, terms_version)
       VALUES ($1, $2, CURRENT_TIMESTAMP, $3)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, created_at`,
      [email, hashed, TERMS_VERSION],
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while registering user." });
  }
});

// LOGIN
router.post("/login", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const { password } = req.body ?? {};

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Older accounts may have been stored with mixed case.
    const userRes = await pool.query(
      "SELECT id, email, password_hash FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [email],
    );
    const user = userRes.rows[0];
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DEMO: a fresh account with sample data, signed in straight away.
// Old demo accounts are cleaned up first, so no scheduled job is needed.
router.post("/demo", demoLimiter, async (req, res) => {
  try {
    await deleteExpiredDemoAccounts(pool);
    const user = await createDemoAccount(pool, demoToday(req.body?.today));

    const token = jwt.sign(
      { id: user.id, email: user.email, demo: true },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    res.status(201).json({ token });
  } catch (err) {
    console.error("Demo account error:", err);
    res.status(500).json({ error: "Couldn't open the demo. Please try again." });
  }
});

export default router;
