import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();
router.use(authenticateToken);

// Provinces and territories, as two-letter codes. Same list as the CHECK in the database.
export const PROVINCES = [
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
];

const COLUMNS = "email, province, gst_hst_registered";

// GET /profile — the signed-in user's tax profile
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [req.user.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /profile — { province: "ON" | null, gst_hst_registered: boolean }
router.put("/", async (req, res) => {
  try {
    const { province, gst_hst_registered } = req.body ?? {};

    if (province !== null && !PROVINCES.includes(province)) {
      return res.status(400).json({ error: "province must be a Canadian province or territory code" });
    }
    if (typeof gst_hst_registered !== "boolean") {
      return res.status(400).json({ error: "gst_hst_registered must be true or false" });
    }

    const result = await pool.query(
      `UPDATE users SET province = $1, gst_hst_registered = $2
       WHERE id = $3
       RETURNING ${COLUMNS}`,
      [province, gst_hst_registered, req.user.id],
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
