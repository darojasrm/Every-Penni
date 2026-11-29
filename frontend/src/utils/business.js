// How much of an expense counts for the business. Expenses saved before this
// field existed have no value and count as 100 % business.
export const businessPct = (expense) => expense.business_use_pct ?? 100;

export const businessAmount = (expense) => (Number(expense.amount) * businessPct(expense)) / 100;

// Short label for lists: null for plain business expenses (the usual case).
export const businessUseLabel = (expense) => {
  const pct = businessPct(expense);
  if (pct === 100) return null;
  if (pct === 0) return "Personal";
  return `${pct}% business`;
};
