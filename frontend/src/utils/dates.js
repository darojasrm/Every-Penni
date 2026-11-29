// Dates are handled as "YYYY-MM-DD" strings in the user's local time zone.
// Never use date.toISOString() for this: it converts to UTC, so in Toronto
// (UTC-5) after 7 pm "today" becomes tomorrow, and in UTC+ zones local
// midnight on the 1st becomes the last day of the previous month.

export const toLocalDateString = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// "2026-11" for the current local month.
export const currentMonthKey = (date = new Date()) =>
  toLocalDateString(date).slice(0, 7);

// "2026-11-27" -> Date at local midnight (new Date("2026-11-27") would be UTC).
export const parseLocalDate = (value) => {
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (date, days) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

// "Today", "Yesterday", "Thu, Nov 27", or "Nov 27, 2025" for other years.
export const formatDayLabel = (value, now = new Date()) => {
  const key = String(value).slice(0, 10);
  if (key === toLocalDateString(now)) return "Today";
  if (key === toLocalDateString(addDays(now, -1))) return "Yesterday";

  const date = parseLocalDate(key);
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString("en-CA", {
    weekday: sameYear ? "short" : undefined,
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  });
};

export const formatShortDate = (date) =>
  date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });

export const monthName = (date = new Date()) =>
  date.toLocaleDateString("en-CA", { month: "long" });

// Quick filters shown as chips above the expense list.
export const DATE_FILTERS = [
  { label: "This month", value: "month" },
  { label: "This week", value: "week" },
  { label: "Today", value: "today" },
  { label: "Last 30 days", value: "last30" },
  { label: "All time", value: "all" },
  { label: "Custom", value: "custom" },
];

// Date range for each quick filter in the toolbar.
export const getRangeForFilter = (filter, custom = {}, now = new Date()) => {
  const today = toLocalDateString(now);

  switch (filter) {
    case "today":
      return { start_date: today, end_date: today };
    case "week": {
      const day = now.getDay();
      const sinceMonday = day === 0 ? 6 : day - 1;
      return {
        start_date: toLocalDateString(addDays(now, -sinceMonday)),
        end_date: today,
      };
    }
    case "month":
      return {
        start_date: toLocalDateString(
          new Date(now.getFullYear(), now.getMonth(), 1),
        ),
        end_date: today,
      };
    case "last30":
      return {
        start_date: toLocalDateString(addDays(now, -29)),
        end_date: today,
      };
    case "custom":
      return {
        start_date: custom.start || undefined,
        end_date: custom.end || undefined,
      };
    default:
      return {};
  }
};
