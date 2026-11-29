// One place for money formatting. Set VITE_CURRENCY (e.g. EUR) and
// VITE_LOCALE (e.g. es-ES) to change it; defaults keep the current behaviour.
const CURRENCY = import.meta.env.VITE_CURRENCY || "CAD";
const LOCALE = import.meta.env.VITE_LOCALE || "en-US";

const formatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
});

export const formatCurrency = (value) => formatter.format(Number(value) || 0);
