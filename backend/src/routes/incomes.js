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
router.use(authenticateToken);

const MAX_DESCRIPTION = 500;
const MAX_CLIENT = 200;
const MAX_PAGE_SIZE = 1000;
const NOT_FOUND = { error: "Income not found or unauthorized" };

const COLUMNS =
  "id, user_id, amount, gst_hst_collected, client, description, income_date, is_business, created_at, updated_at";

const optionalText = (value, max, field) => {
  if (value == null || value === "") return { value: null };
  if (typeof value !== "string") return { error: `${field} must be text` };
  const trimmed = value.trim();
  if (trimmed.length > max) return { error: `${field} must be at most ${max} characters` };
  return { value: trimmed || null };
};

// Validates the body shared by POST and PUT. Returns { error } or { values }.
const validateIncomeBody = (body) => {
  const { amount, gst_hst_collected, client, description, income_date, is_business } = body ?? {};

  // is_business: true = client payment (counts for GST/HST and the T2125),
  // false = personal income such as a salary. Optional: undefined keeps the
  // stored value on PUT and means business on POST (older clients).
  if (is_business !== undefined && typeof is_business !== "boolean") {
    return { error: "is_business must be true or false" };
  }

  const parsedAmount = parseAmount(amount);
  if (parsedAmount === null || parsedAmount === 0) {
    return { error: "amount must be a number greater than 0" };
  }

  // GST/HST is optional; when given it can't be negative or larger than the
  // amount itself (the highest rate in Canada is 15 %).
  let gst = null;
  if (gst_hst_collected != null && gst_hst_collected !== "") {
    gst = parseAmount(gst_hst_collected);
    if (gst === null || gst > parsedAmount) {
      return { error: "gst_hst_collected must be between 0 and the amount" };
    }
  }

  // GST/HST is only charged on business income.
  if (is_business === false && gst !== null) {
    return { error: "Personal income can't have GST/HST collected" };
  }

  if (!isValidDate(income_date)) {
    return { error: "income_date must be a valid date (YYYY-MM-DD)" };
  }

  const clientField = optionalText(client, MAX_CLIENT, "client");
  if (clientField.error) return { error: clientField.error };
  const descriptionField = optionalText(description, MAX_DESCRIPTION, "description");
  if (descriptionField.error) return { error: descriptionField.error };

  return {
    values: [parsedAmount, gst, clientField.value, descriptionField.value, income_date],
    isBusiness: is_business,
  };
};

// GET /incomes?start_date&end_date&limit&offset — newest first
router.get("/", async (req, res) => {
  try {
    const { start_date, end_date, limit, offset } = req.query;

    if (start_date && !isValidDate(start_date)) {
      return res.status(400).json({ error: "Invalid start_date" });
    }
    if (end_date && !isValidDate(end_date)) {
      return res.status(400).json({ error: "Invalid end_date" });
    }
    const parsedLimit = parseNonNegativeInt(limit, MAX_PAGE_SIZE);
    const parsedOffset = parseNonNegativeInt(offset);
    if (parsedLimit === null || parsedOffset === null) {
      return res.status(400).json({ error: "limit and offset must be non-negative integers" });
    }

    const params = [req.user.id];
    let query = `SELECT ${COLUMNS} FROM incomes WHERE user_id = $1`;
    if (start_date) {
      params.push(start_date);
      query += ` AND income_date >= $${params.length}`;
    }
    if (end_date) {
      params.push(end_date);
      query += ` AND income_date <= $${params.length}`;
    }
    query += " ORDER BY income_date DESC, created_at DESC";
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

router.post("/", async (req, res) => {
  try {
    const { error, values, isBusiness } = validateIncomeBody(req.body);
    if (error) return res.status(400).json({ error });

    const result = await pool.query(
      `INSERT INTO incomes
         (amount, gst_hst_collected, client, description, income_date, user_id, is_business)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${COLUMNS}`,
      [...values, req.user.id, isBusiness ?? true],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!isUuid(req.params.id)) return res.status(404).json(NOT_FOUND);

    const { error, values, isBusiness } = validateIncomeBody(req.body);
    if (error) return res.status(400).json({ error });

    // Ownership check and update in one statement.
    const result = await pool.query(
      `UPDATE incomes
       SET amount = $1, gst_hst_collected = $2, client = $3, description = $4, income_date = $5,
           is_business = COALESCE($8, is_business)
       WHERE id = $6 AND user_id = $7
       RETURNING ${COLUMNS}`,
      [...values, req.params.id, req.user.id, isBusiness ?? null],
    );
    if (result.rows.length === 0) return res.status(404).json(NOT_FOUND);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!isUuid(req.params.id)) return res.status(404).json(NOT_FOUND);

    const result = await pool.query(
      "DELETE FROM incomes WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id],
    );
    if (result.rows.length === 0) return res.status(404).json(NOT_FOUND);
    res.json({ message: "Income deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
