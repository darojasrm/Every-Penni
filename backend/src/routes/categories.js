import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

// Default categories (user_id IS NULL) plus the user's own.
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, color, is_default, user_id, t2125_line, deductible_pct
       FROM categories
       WHERE user_id IS NULL OR user_id = $1
       ORDER BY is_default DESC, name ASC`,
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Get categories error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
