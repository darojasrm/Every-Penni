import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";

// Demo accounts let visitors try Loonly without signing up. Each visitor gets
// their own account (so nobody sees what someone else typed), filled with an
// invented freelancer's data dated relative to today, so "this month" always
// has activity.
//
// They are told apart by their email domain: ".invalid" is reserved and can
// never belong to a real person. No extra column or migration is needed.
export const DEMO_EMAIL_DOMAIN = "demo.loonly.invalid";
export const DEMO_TTL_HOURS = 24;
const TERMS_VERSION = "2026-11-29";

const pad = (n) => String(n).padStart(2, "0");
const formatDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// A date `monthsAgo` months back, on `day`. Never later than today, so the
// current month only shows what has "already happened".
const dateFor = (today, monthsAgo, day) => {
  const lastDay = new Date(today.getFullYear(), today.getMonth() - monthsAgo + 1, 0).getDate();
  const d = new Date(today.getFullYear(), today.getMonth() - monthsAgo, Math.min(day, lastDay));
  return formatDate(d > today ? today : d);
};

// [monthsAgo, day, amount, client, description, is_business]
const INCOMES = [
  [8, 14, 1800, "Harbour Fitness", "Membership sign-up site", true],
  [5, 9, 950, "Cedar Books", "Online catalogue", true],
  [2, 8, 2400, "Northwind Studio", "Website redesign", true],
  [2, 22, 850, "Maple & Co. Bakery", "Landing page", true],
  [2, 28, 3200, "Employer", "Salary", false],
  [1, 5, 1200, "Northwind Studio", "Monthly retainer", true],
  [1, 19, 3100, "Lakeside Dental", "Online booking site", true],
  [1, 28, 3200, "Employer", "Salary", false],
  [0, 2, 1200, "Northwind Studio", "Monthly retainer", true],
];

// [monthsAgo, day, amount, category name, description, business %, GST/HST paid]
const EXPENSES = [
  [2, 1, 1650, "Rent", "Apartment rent", 0, null],
  [2, 3, 20.34, "Office & software", "Figma subscription", 100, 2.34],
  [2, 12, 65, "Phone & internet", "Phone bill", 40, 7.48],
  [2, 18, 112.4, "Food", "Groceries", 0, null],
  [1, 1, 1650, "Rent", "Apartment rent", 0, null],
  [1, 3, 20.34, "Office & software", "Figma subscription", 100, 2.34],
  [1, 12, 65, "Phone & internet", "Phone bill", 40, 7.48],
  [1, 15, 38.9, "Office supplies", "Notebooks and pens", 100, 4.47],
  [1, 21, 96.15, "Food", "Groceries", 0, null],
  [0, 1, 1650, "Rent", "Apartment rent", 0, null],
  [0, 1, 20.34, "Office & software", "Figma subscription", 100, 2.34],
  [0, 2, 65, "Phone & internet", "Phone bill", 40, 7.48],
  [0, 2, 156, "Transport", "TTC monthly pass", 0, null],
  [0, 3, 84.27, "Food", "Groceries", 0, null],
  [0, 3, 28.5, "Entertainment", "Movie night", 0, null],
  [0, 4, 46.8, "Meals with clients", "Lunch with Lakeside Dental", 100, 5.38],
];

const MONTHLY_BUDGET = 2800;

// Deletes demo accounts older than DEMO_TTL_HOURS. Their expenses, income and
// budgets go with them (ON DELETE CASCADE).
export const deleteExpiredDemoAccounts = (db) =>
  db.query(
    `DELETE FROM users
     WHERE email LIKE $1
       AND created_at < NOW() - make_interval(hours => $2)`,
    [`demo-%@${DEMO_EMAIL_DOMAIN}`, DEMO_TTL_HOURS],
  );

// Creates one demo account with its data in a single transaction and returns
// { id, email }. `pool` is the pg pool.
export const createDemoAccount = async (pool, today = new Date()) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const email = `demo-${randomUUID().slice(0, 8)}@${DEMO_EMAIL_DOMAIN}`;
    // Random password nobody knows: a demo account can only be opened through
    // the demo button.
    const passwordHash = await bcrypt.hash(randomBytes(24).toString("base64url"), 10);

    const { rows } = await client.query(
      `INSERT INTO users
         (email, password_hash, province, gst_hst_registered, usage_mode,
          terms_accepted_at, terms_version)
       VALUES ($1, $2, 'ON', FALSE, 'both', CURRENT_TIMESTAMP, $3)
       RETURNING id, email`,
      [email, passwordHash, TERMS_VERSION],
    );
    const user = rows[0];

    const { rows: categories } = await client.query(
      "SELECT id, name FROM categories WHERE user_id IS NULL",
    );
    const categoryId = (name) => {
      const found = categories.find((c) => c.name === name);
      if (!found) throw new Error(`Demo data needs the default category "${name}"`);
      return found.id;
    };

    for (const [monthsAgo, day, amount, clientName, description, isBusiness] of INCOMES) {
      await client.query(
        `INSERT INTO incomes (user_id, amount, client, description, income_date, is_business)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id, amount, clientName, description, dateFor(today, monthsAgo, day), isBusiness],
      );
    }

    for (const [monthsAgo, day, amount, category, description, businessPct, gstHst] of EXPENSES) {
      await client.query(
        `INSERT INTO expenses
           (user_id, category_id, amount, description, expense_date, business_use_pct, gst_hst_paid)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user.id,
          categoryId(category),
          amount,
          description,
          dateFor(today, monthsAgo, day),
          businessPct,
          gstHst,
        ],
      );
    }

    // Same shape as POST /budgets: the overall budget for the current month.
    await client.query(
      `INSERT INTO budgets (user_id, category_id, amount, period, start_date, end_date)
       VALUES ($1, NULL, $2, 'monthly', $3, $4)`,
      [
        user.id,
        MONTHLY_BUDGET,
        formatDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
      ],
    );

    await client.query("COMMIT");
    return user;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};
