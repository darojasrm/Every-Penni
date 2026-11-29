// Dates are handled as "YYYY-MM-DD" strings in the user's local time zone.
// Never use date.toISOString() for this: it converts to UTC, so in Madrid
// (UTC+1) local midnight on the 1st becomes the 31st of the previous month,
// and in Bogotá (UTC-5) after 7 pm "today" becomes tomorrow.

export const toLocalDateString = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// "2026-11" for the current local month.
export const currentMonthKey = (date = new Date()) =>
  toLocalDateString(date).slice(0, 7);
