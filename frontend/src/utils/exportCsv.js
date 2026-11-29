import { toLocalDateString } from "./dates";

// Builds a CSV (quoted values, BOM so Excel reads accents) and downloads it.
const downloadCsv = (name, headers, rows) => {
  const csvContent = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob(["﻿" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `every-penni-${name}-${toLocalDateString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportExpensesToCsv = (expenses) => {
  if (!expenses?.length) return;
  downloadCsv(
    "expenses",
    ["Date", "Description", "Category", "Amount", "GST/HST paid", "Business use %"],
    expenses.map((e) => [
      e.expense_date || "",
      e.description || "",
      e.category_name || "Uncategorized",
      e.amount || "0",
      e.gst_hst_paid ?? "",
      e.business_use_pct ?? 100,
    ]),
  );
};

export const exportIncomesToCsv = (incomes) => {
  if (!incomes?.length) return;
  downloadCsv(
    "income",
    ["Date", "Client", "Description", "Amount (before GST/HST)", "GST/HST collected"],
    incomes.map((i) => [
      i.income_date || "",
      i.client || "",
      i.description || "",
      i.amount || "0",
      i.gst_hst_collected ?? "",
    ]),
  );
};
