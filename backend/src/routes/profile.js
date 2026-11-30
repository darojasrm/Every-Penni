import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();
router.use(authenticateToken);

// Provinces and territories, as two-letter codes. Same list as the CHECK in the database.
export const PROVINCES = [
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
];

// How the user uses the app. Same list as the CHECK in the database.
export const USAGE_MODES = ["personal", "business", "both"];

const COLUMNS = "email, province, gst_hst_registered, usage_mode";

// GET /profile — the signed-in user's profile (tax settings and usage mode)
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

// PUT /profile — any of:
//   province: "ON" | null, gst_hst_registered: boolean,
//   usage_mode: "personal" | "business" | "both"
// Fields left out keep their value, so the tax dialog and the usage chooser can
// each save only their own part.
router.put("/", async (req, res) => {
  try {
    const body = req.body ?? {};
    const sets = [];
    const params = [];
    const set = (column, value) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };

    if ("province" in body) {
      if (body.province !== null && !PROVINCES.includes(body.province)) {
        return res
          .status(400)
          .json({ error: "province must be a Canadian province or territory code" });
      }
      set("province", body.province);
    }
    if ("gst_hst_registered" in body) {
      if (typeof body.gst_hst_registered !== "boolean") {
        return res.status(400).json({ error: "gst_hst_registered must be true or false" });
      }
      set("gst_hst_registered", body.gst_hst_registered);
    }
    if ("usage_mode" in body) {
      if (!USAGE_MODES.includes(body.usage_mode)) {
        return res.status(400).json({ error: "usage_mode must be personal, business or both" });
      }
      set("usage_mode", body.usage_mode);
    }
    if (sets.length === 0) {
      return res.status(400).json({ error: "Nothing to update" });
    }

    // Column names come from the fixed list above, never from the request.
    params.push(req.user.id);
    const result = await pool.query(
      `UPDATE users SET ${sets.join(", ")}
       WHERE id = $${params.length}
       RETURNING ${COLUMNS}`,
      params,
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
