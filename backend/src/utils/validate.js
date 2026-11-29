const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// DECIMAL(10,2) holds up to 99,999,999.99
const MAX_AMOUNT = 99999999.99;

export const isUuid = (value) => typeof value === "string" && UUID_RE.test(value);

export const isValidDate = (value) => {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
};

export const parseAmount = (value) => {
  const amount = Number(value);
  if (value === null || value === "" || !Number.isFinite(amount)) return null;
  if (amount < 0 || amount > MAX_AMOUNT) return null;
  return Math.round(amount * 100) / 100;
};

export const parseNonNegativeInt = (value, max = Infinity) => {
  if (value === undefined || value === "") return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return null;
  return Math.min(n, max);
};

export const isValidEmail = (value) =>
  typeof value === "string" &&
  value.length <= 255 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
