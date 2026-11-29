import { toLocalDateString } from "./dates";

export const exportExpensesToCsv = (expenses) => {
  if (!expenses || expenses.length === 0) {
    alert("No expenses to export.");
    return;
  }

  const headers = ["Date", "Description", "Category", "Amount"];

  const rows = expenses.map((expense) => [
    expense.expense_date || "",
    expense.description || "",
    expense.category_name || "Uncategorized",
    expense.amount || "0",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => {
          const escapedValue = String(value).replaceAll('"', '""');
          return `"${escapedValue}"`;
        })
        .join(","),
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  const today = toLocalDateString();
  link.setAttribute("download", `every-penni-expenses-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};
