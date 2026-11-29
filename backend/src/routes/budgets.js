import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";
import { parseAmount } from "../utils/validate.js";

const router = express.Router();

router.use(authenticateToken);

// GET current user's monthly budget
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT *
       FROM budgets
       WHERE user_id = $1
         AND period = 'monthly'
         AND category_id IS NULL
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId],
    );

    res.json(result.rows[0] || null);
  } catch (err) {
    console.error("Get budget error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// "YYYY-MM-DD" built from local date parts (toISOString() converts to UTC and
// can shift the day when the server is not on UTC).
const formatDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

// CREATE or UPDATE the overall monthly budget.
// Only the overall monthly budget exists in the UI today, so the period and
// category are fixed here instead of trusted from the request body.
router.post("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const amount = parseAmount(req.body?.amount);

    if (amount === null) {
      return res.status(400).json({
        error: "Valid budget amount is required",
      });
    }

    const now = new Date();
    const startDate = formatDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const endDate = formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));

    // Update the latest one instead of inserting a new row on every save.
    const updated = await pool.query(
      `UPDATE budgets
       SET amount = $2, start_date = $3, end_date = $4
       WHERE id = (
         SELECT id FROM budgets
         WHERE user_id = $1 AND period = 'monthly' AND category_id IS NULL
         ORDER BY created_at DESC
         LIMIT 1
       )
       RETURNING *`,
      [userId, amount, startDate, endDate],
    );

    if (updated.rows.length > 0) {
      return res.json(updated.rows[0]);
    }

    const result = await pool.query(
      `INSERT INTO budgets
        (user_id, category_id, amount, period, start_date, end_date)
       VALUES ($1, NULL, $2, 'monthly', $3, $4)
       RETURNING *`,
      [userId, amount, startDate, endDate],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Save budget error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
