import express from "express";
import pool from "../config/db.js";
import bcrypt from "bcrypt";
import { authenticateToken } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";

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

// GET /profile/export — everything stored about the user, as JSON (the right to
// access and data portability under PIPEDA and Quebec's Law 25).
// Password hashes are never included.
router.get("/export", async (req, res) => {
  try {
    const id = req.user.id;
    const [user, expenses, incomes, budgets, categories] = await Promise.all([
      pool.query(
        `SELECT email, province, gst_hst_registered, usage_mode, created_at,
                terms_accepted_at, terms_version
         FROM users WHERE id = $1`,
        [id],
      ),
      pool.query(
        `SELECT e.id, e.amount, e.description, e.expense_date, e.business_use_pct, e.gst_hst_paid,
                c.name AS category, e.created_at, e.updated_at
         FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
         WHERE e.user_id = $1 ORDER BY e.expense_date, e.created_at`,
        [id],
      ),
      pool.query(
        `SELECT id, amount, gst_hst_collected, client, description, income_date, is_business,
                created_at, updated_at
         FROM incomes WHERE user_id = $1 ORDER BY income_date, created_at`,
        [id],
      ),
      pool.query(
        `SELECT amount, period, start_date, end_date, created_at
         FROM budgets WHERE user_id = $1 ORDER BY created_at`,
        [id],
      ),
      pool.query(
        `SELECT name, color, created_at FROM categories WHERE user_id = $1 ORDER BY name`,
        [id],
      ),
    ]);
    if (user.rows.length === 0) return res.status(404).json({ error: "User not found" });

    res.json({
      exported_at: new Date().toISOString(),
      account: user.rows[0],
      expenses: expenses.rows,
      incomes: incomes.rows,
      budgets: budgets.rows,
      custom_categories: categories.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// 5 attempts per 15 minutes per IP: the password check must not become a way
// to guess passwords.
const deleteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many attempts. Please wait a few minutes and try again.",
});

// DELETE /profile — { password } — deletes the account and everything in it.
// Rows are deleted explicitly, in one transaction, so nothing is left behind
// even if a foreign key in an older database wasn't created with ON DELETE CASCADE.
router.delete("/", deleteLimiter, async (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Enter your password to confirm." });
  }

  const client = await pool.connect();
  try {
    const user = await client.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
    if (user.rows.length === 0) return res.status(404).json({ error: "User not found" });

    const match = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!match) return res.status(400).json({ error: "That password isn't right." });

    await client.query("BEGIN");
    for (const table of ["expenses", "incomes", "budgets", "recurring_expenses", "sessions", "categories"]) {
      // Table names come from the fixed list above, never from the request.
      await client.query(`DELETE FROM ${table} WHERE user_id = $1`, [req.user.id]);
    }
    await client.query("DELETE FROM users WHERE id = $1", [req.user.id]);
    await client.query("COMMIT");

    res.json({ message: "Account deleted" });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error(err);
    res.status(500).json({ error: "Server error" });
  } finally {
    client.release();
  }
});

export default router;
