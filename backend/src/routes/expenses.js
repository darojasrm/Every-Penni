import express from "express";
import pool from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";
import {
  isUuid,
  isValidDate,
  parseAmount,
  parseNonNegativeInt,
} from "../utils/validate.js";

const router = express.Router();

// Add middleware to all routes
router.use(authenticateToken);

const MAX_DESCRIPTION = 500;
const MAX_PAGE_SIZE = 1000;

// Validates the body shared by POST and PUT. Returns { error } or { values }.
const validateExpenseBody = async (body, userId) => {
  const { category_id, amount, description, expense_date, business_use_pct, gst_hst_paid } =
    body ?? {};

  const parsedAmount = parseAmount(amount);
  if (parsedAmount === null) {
    return { error: "amount must be a number between 0 and 99,999,999.99" };
  }

  if (!isValidDate(expense_date)) {
    return { error: "expense_date must be a valid date (YYYY-MM-DD)" };
  }

  if (description != null && typeof description !== "string") {
    return { error: "description must be text" };
  }
  if (description && description.length > MAX_DESCRIPTION) {
    return { error: `description must be at most ${MAX_DESCRIPTION} characters` };
  }

  // Optional on PUT so older clients don't wipe them: undefined = keep as is.
  let businessUsePct;
  if (business_use_pct !== undefined) {
    const pct = Number(business_use_pct);
    const isNumberLike =
      typeof business_use_pct === "number" ||
      (typeof business_use_pct === "string" && business_use_pct.trim() !== "");
    if (!isNumberLike || !Number.isInteger(pct) || pct < 0 || pct > 100) {
      return { error: "business_use_pct must be a whole number from 0 to 100" };
    }
    businessUsePct = pct;
  }

  // GST/HST is included in what you paid, so it can't be more than the amount.
  let gstHstPaid;
  if (gst_hst_paid !== undefined) {
    if (gst_hst_paid === null || gst_hst_paid === "") {
      gstHstPaid = null;
    } else {
      gstHstPaid = parseAmount(gst_hst_paid);
      if (gstHstPaid === null || gstHstPaid > parsedAmount) {
        return { error: "gst_hst_paid must be between 0 and the amount" };
      }
    }
  }

  let categoryId = null;
  if (category_id) {
    if (!isUuid(category_id)) return { error: "Invalid category" };

    // Only default categories or the user's own may be used.
    const cat = await pool.query(
      "SELECT id FROM categories WHERE id = $1 AND (user_id IS NULL OR user_id = $2)",
      [category_id, userId],
    );
    if (cat.rows.length === 0) return { error: "Invalid category" };
    categoryId = category_id;
  }

  return {
    values: {
      categoryId,
      amount: parsedAmount,
      description: description?.trim() || null,
      expenseDate: expense_date,
      businessUsePct,
      gstHstPaid,
    },
  };
};

// POST --- CREATE expense
router.post("/", async (req, res) => {
  try {
    const user_id = req.user.id;

    const { error, values } = await validateExpenseBody(req.body, user_id);
    if (error) return res.status(400).json({ error });

    const result = await pool.query(
      `INSERT INTO expenses
         (user_id, category_id, amount, description, expense_date, business_use_pct, gst_hst_paid)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        user_id,
        values.categoryId,
        values.amount,
        values.description,
        values.expenseDate,
        values.businessUsePct ?? 100,
        values.gstHstPaid ?? null,
      ],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET -- READ expenses with filters, sorting and pagination
router.get("/", async (req, res) => {
  try {
    const {
      category_id,
      start_date,
      end_date,
      limit,
      offset,
      sort_by,
      sort_order,
    } = req.query;
    const user_id = req.user.id; // taken from JWT

    if (category_id && !isUuid(category_id)) {
      return res.status(400).json({ error: "Invalid category_id" });
    }
    if (start_date && !isValidDate(start_date)) {
      return res.status(400).json({ error: "Invalid start_date" });
    }
    if (end_date && !isValidDate(end_date)) {
      return res.status(400).json({ error: "Invalid end_date" });
    }

    const parsedLimit = parseNonNegativeInt(limit, MAX_PAGE_SIZE);
    const parsedOffset = parseNonNegativeInt(offset);
    if (parsedLimit === null || parsedOffset === null) {
      return res
        .status(400)
        .json({ error: "limit and offset must be non-negative integers" });
    }

    let query = `
      SELECT
        e.id,
        e.user_id,
        e.category_id,
        e.amount,
        e.description,
        e.expense_date,
        e.business_use_pct,
        e.gst_hst_paid,
        e.created_at,
        e.updated_at,
        c.name AS category_name,
        c.color
      FROM expenses e
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE e.user_id = $1
    `;

    const params = [user_id];

    // Filters
    if (category_id) {
      params.push(category_id);
      query += ` AND e.category_id = $${params.length}`;
    }
    if (start_date) {
      params.push(start_date);
      query += ` AND e.expense_date >= $${params.length}`;
    }
    if (end_date) {
      params.push(end_date);
      query += ` AND e.expense_date <= $${params.length}`;
    }

    // Sorting (whitelisted, so safe to interpolate)
    const allowedSort = ["expense_date", "amount", "created_at"];
    const sortColumn = allowedSort.includes(sort_by) ? sort_by : "expense_date";
    const sortDirection = sort_order === "asc" ? "ASC" : "DESC";
    query += ` ORDER BY e.${sortColumn} ${sortDirection}, e.created_at DESC`;

    // Pagination
    if (parsedLimit !== undefined) {
      params.push(parsedLimit);
      query += ` LIMIT $${params.length}`;
    }
    if (parsedOffset !== undefined) {
      params.push(parsedOffset);
      query += ` OFFSET $${params.length}`;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT -- UPDATE expense
router.put("/:id", async (req, res) => {
  try {
    const expenseId = req.params.id;
    const user_id = req.user.id;

    if (!isUuid(expenseId)) {
      return res.status(404).json({ error: "Expense not found or unauthorized" });
    }

    const { error, values } = await validateExpenseBody(req.body, user_id);
    if (error) return res.status(400).json({ error });

    // Ownership check and update in one statement.
    const result = await pool.query(
      `UPDATE expenses
       SET category_id = $1,
           amount = $2,
           description = $3,
           expense_date = $4,
           business_use_pct = COALESCE($7, business_use_pct),
           gst_hst_paid = CASE WHEN $8 THEN $9 ELSE gst_hst_paid END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [
        values.categoryId,
        values.amount,
        values.description,
        values.expenseDate,
        expenseId,
        user_id,
        values.businessUsePct ?? null,
        values.gstHstPaid !== undefined,
        values.gstHstPaid ?? null,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Expense not found or unauthorized" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE expense
router.delete("/:id", async (req, res) => {
  try {
    const expenseId = req.params.id;
    const user_id = req.user.id;

    if (!isUuid(expenseId)) {
      return res.status(404).json({ error: "Expense not found or unauthorized" });
    }

    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id",
      [expenseId, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Expense not found or unauthorized" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
