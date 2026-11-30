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
         WHERE user_id = $1 AND income_date BETWEEN $2 AND $3 AND is_business
         GROUP BY 1`,
        [userId, windowStart, today],
      ),
      // GST/HST you charged clients, this quarter and this year.
      pool.query(
        `SELECT
           COALESCE(SUM(gst_hst_collected) FILTER (WHERE income_date >= $2), 0) AS quarter,
           COALESCE(SUM(gst_hst_collected), 0) AS year
         FROM incomes
         WHERE user_id = $1 AND income_date BETWEEN $3 AND $4 AND is_business`,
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

// T2125 Part 5 lines used by the default business categories.
// To be confirmed by a CPA; see db/migrations/005_t2125_categories.sql.
const T2125_LINES = {
  8521: "Advertising",
  8523: "Meals and entertainment (allowable part only)",
  8690: "Insurance",
  8710: "Interest and bank charges",
  8760: "Business taxes, licences and memberships",
  8810: "Office expenses",
  8811: "Office stationery and supplies",
  8860: "Professional fees (includes legal and accounting fees)",
  8910: "Rent",
  8960: "Repairs and maintenance",
  9200: "Travel expenses",
  9220: "Telephone and utilities",
  9270: "Other expenses",
  9275: "Delivery, freight and express",
  9281: "Motor vehicle expenses (not including CCA)",
  9945: "Business-use-of-home expenses",
};

// GET /tax/t2125?year=2026 — a draft of the T2125 numbers for one calendar year.
//
// Each expense counts for its business share (business_use_pct) and, for
// categories like meals, only the deductible part (deductible_pct).
// If the user is registered for GST/HST, the tax they paid is left out of the
// expense, because they get it back as an input tax credit instead.
router.get("/t2125", async (req, res) => {
  try {
    const year = Number(req.query.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return res.status(400).json({ error: "year must be a 4-digit year" });
    }
    const userId = req.user.id;
    const start = `${year}-01-01`;
    const end = `${year}-12-31`;

    const profile = await pool.query("SELECT gst_hst_registered FROM users WHERE id = $1", [userId]);
    const registered = Boolean(profile.rows[0]?.gst_hst_registered);

    const [income, expenses] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(amount), 0) AS gross, COALESCE(SUM(gst_hst_collected), 0) AS collected
         FROM incomes
         WHERE user_id = $1 AND income_date BETWEEN $2 AND $3 AND is_business`,
        [userId, start, end],
      ),
      pool.query(
        `SELECT
           c.t2125_line,
           COALESCE(c.name, 'Uncategorized') AS category,
           COUNT(*)::int AS count,
           SUM(base * e.business_use_pct / 100.0) AS business_amount,
           SUM(base * e.business_use_pct / 100.0 * COALESCE(c.deductible_pct, 100) / 100.0) AS deductible
         FROM (
           SELECT *, amount - CASE WHEN $4::boolean THEN COALESCE(gst_hst_paid, 0) ELSE 0 END AS base
           FROM expenses
           WHERE user_id = $1 AND expense_date BETWEEN $2 AND $3 AND business_use_pct > 0
         ) e
         LEFT JOIN categories c ON c.id = e.category_id
         GROUP BY c.t2125_line, COALESCE(c.name, 'Uncategorized')`,
        [userId, start, end, registered],
      ),
    ]);

    // Business expenses on a T2125 line, merged per line.
    const byLine = new Map();
    // Business expenses in an everyday category (or none): not on the form until recategorized.
    const unassigned = [];

    for (const row of expenses.rows) {
      if (row.t2125_line === null) {
        unassigned.push({
          category: row.category,
          amount: toNumber(row.business_amount),
          count: row.count,
        });
        continue;
      }
      const line = byLine.get(row.t2125_line) || {
        line: row.t2125_line,
        label: T2125_LINES[row.t2125_line] || "Other expenses",
        amount: 0,
        business_amount: 0,
        count: 0,
        categories: [],
      };
      line.amount = toNumber(line.amount + Number(row.deductible));
      line.business_amount = toNumber(line.business_amount + Number(row.business_amount));
      line.count += row.count;
      line.categories.push(row.category);
      byLine.set(row.t2125_line, line);
    }

    const lines = [...byLine.values()].sort((a, b) => a.line - b.line);
    const totalExpenses = toNumber(lines.reduce((s, l) => s + l.amount, 0));
    const gross = toNumber(income.rows[0].gross);
    unassigned.sort((a, b) => b.amount - a.amount);

    res.json({
      year,
      gst_hst_registered: registered,
      gross_income: gross, // line 8299 (before GST/HST)
      gst_hst_collected: toNumber(income.rows[0].collected),
      lines,
      total_expenses: totalExpenses, // line 9368
      net_income: toNumber(gross - totalExpenses), // line 9369, before CCA and adjustments
      unassigned,
      unassigned_total: toNumber(unassigned.reduce((s, u) => s + u.amount, 0)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
