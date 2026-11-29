import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool, types } = pkg;

// Postgres DATE columns (type OID 1082) are parsed by `pg` into JS Date objects at
// the server's local midnight, which JSON-serialize as "2026-11-01T00:00:00.000Z".
// Browsers in other time zones then show or count the wrong day.
// Keep them as plain "YYYY-MM-DD" strings, exactly as stored.
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Neon requires SSL. Set DATABASE_SSL=false for a local Postgres without SSL.
  ssl:
    process.env.DATABASE_SSL === "false"
      ? false
      : {
          rejectUnauthorized: false,
        },
});

export default pool;
