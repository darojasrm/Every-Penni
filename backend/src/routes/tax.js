import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";
import { isValidDate } from "../utils/validate.js";

const router = express.Router();
router.use(authenticateToken);

// You stop being a "small supplier" (and must register for GST/HST) when your
// taxable revenue passes this in one calendar quarter or over four consecutive
// calendar quarters.
const SMALL_SUPPLIER_LIMIT = 30000;

// Plain "YYYY-MM-DD" date helpers in UTC, so the server's time zone never shifts a day.
const parse = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fmt = (date) => date.toISOString().slice(0, 10);
const quarterStart = (date, offset = 0) => {
  const q = Math.floor(date.getUTCMonth() / 3) + offset;
  return new Date(Date.UTC(date.getUTCFullYear(), q * 3, 1));
};
const quarterLabel = (start) => `Q${start.getUTCMonth() / 3 + 1} ${start.getUTCFullYear()}`;

const toNumber = (value) => Math.round(Number(value || 0) * 100) / 100;

// GET /tax/summary?as_of=YYYY-MM-DD
// as_of is the user's "today" (sent by the browser, so it's their local date).
router.get("/summary", async (req, res) => {
  try {
    const asOfParam = req.query.as_of;
    if (asOfParam !== undefined && !isValidDate(asOfParam)) {
      return res.status(400).json({ error: "as_of must be a valid date (YYYY-MM-DD)" });
    }
    const asOf = asOfParam ? parse(asOfParam) : parse(fmt(new Date()));
    const userId = req.user.id;

    // The current quarter (so far) and the three before it.
    const quarters = [-3, -2, -1, 0].map((offset) => {
      const start = quarterStart(asOf, offset);
      const end = offset === 0 ? asOf : new Date(quarterStart(asOf, offset + 1) - 86400000);
      return { label: quarterLabel(start), start: fmt(start), end: fmt(end) };
    });
    const windowStart = quarters[0].start;
    const today = fmt(asOf);
    const yearStart = `${asOf.getUTCFullYear()}-01-01`;
    const currentQuarterStart = quarters[3].start;

    const [incomeByQuarter, collected, paid] = await Promise.all([
      pool.query(
        `SELECT date_trunc('quarter', income_date)::date AS start, SUM(amount) AS total
         FROM incomes
         WHERE user_id = $1 AND income_date BETWEEN $2 AND $3
         GROUP BY 1`,
        [userId, windowStart, today],
      ),
      // GST/HST you charged clients, this quarter and this year.
      pool.query(
        `SELECT
           COALESCE(SUM(gst_hst_collected) FILTER (WHERE income_date >= $2), 0) AS quarter,
           COALESCE(SUM(gst_hst_collected), 0) AS year
         FROM incomes
         WHERE user_id = $1 AND income_date BETWEEN $3 AND $4`,
        [userId, currentQuarterStart, yearStart, today],
      ),
      // GST/HST you paid, only the business share counts (input tax credits).
      pool.query(
        `SELECT
           COALESCE(SUM(gst_hst_paid * business_use_pct / 100.0) FILTER (WHERE expense_date >= $2), 0) AS quarter,
           COALESCE(SUM(gst_hst_paid * business_use_pct / 100.0), 0) AS year
         FROM expenses
         WHERE user_id = $1 AND expense_date BETWEEN $3 AND $4 AND gst_hst_paid IS NOT NULL`,
        [userId, currentQuarterStart, yearStart, today],
      ),
    ]);

    const totals = Object.fromEntries(
      incomeByQuarter.rows.map((r) => [r.start, toNumber(r.total)]),
    );
    const quarterIncome = quarters.map((q) => ({ ...q, income: totals[q.start] || 0 }));
    const fourQuarters = toNumber(quarterIncome.reduce((s, q) => s + q.income, 0));

    const balance = (row) => {
      const c = toNumber(row.c);
      const p = toNumber(row.p);
      return { collected: c, paid: p, net: toNumber(c - p) };
    };

    res.json({
      as_of: today,
      threshold: {
        limit: SMALL_SUPPLIER_LIMIT,
        quarters: quarterIncome,
        four_quarter_income: fourQuarters,
        over_limit:
          fourQuarters > SMALL_SUPPLIER_LIMIT ||
          quarterIncome.some((q) => q.income > SMALL_SUPPLIER_LIMIT),
      },
      // net > 0: you owe about this much; net < 0: you'd get a refund.
      quarter: {
        label: quarters[3].label,
        start: currentQuarterStart,
        end: today,
        ...balance({ c: collected.rows[0].quarter, p: paid.rows[0].quarter }),
      },
      year: {
        start: yearStart,
        end: today,
        ...balance({ c: collected.rows[0].year, p: paid.rows[0].year }),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
