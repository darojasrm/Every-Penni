import { currentMonthKey } from "./dates";

export const calculateStats = (expenses) => {
  // expense_date is "YYYY-MM-DD"; compare the "YYYY-MM" prefix as text so the
  // browser's time zone can't move an expense into another month.
  const month = currentMonthKey();

  const thisMonthExpenses = expenses.filter((exp) =>
    String(exp.expense_date).startsWith(month),
  );

  if (thisMonthExpenses.length === 0) {
    return { total: 0, count: 0, average: 0 };
  }

  const total = thisMonthExpenses.reduce(
    (sum, exp) => sum + Number(exp.amount),
    0,
  );
  const count = thisMonthExpenses.length;
  const average = total / count;

  return { total, count, average };
};
