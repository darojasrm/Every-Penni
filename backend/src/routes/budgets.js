import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

// GET current user's monthly budget
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const now = new Date();

    const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    const result = await pool.query(
      `SELECT *
       FROM budgets
       WHERE user_id = $1
         AND period = 'monthly'
         AND category_id IS NULL
         AND start_date = $2
         AND end_date = $3
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, startDate, endDate],
    );

    res.json(result.rows[0] || null);
  } catch (err) {
    console.error("Get budget error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE or UPDATE monthly budget
router.post("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, period = "monthly", category_id = null } = req.body;

    if (amount === undefined || amount === null || Number(amount) < 0) {
      return res.status(400).json({
        error: "Valid budget amount is required",
      });
    }

    const now = new Date();

    const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    const result = await pool.query(
      `INSERT INTO budgets 
        (user_id, category_id, amount, period, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, category_id, amount, period, startDate, endDate],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Save budget error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
