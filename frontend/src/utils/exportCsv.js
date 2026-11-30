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

// Everything the API returns for "Download my data", as a JSON file.
export const downloadMyData = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `every-penni-my-data-${toLocalDateString()}.json`);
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

// The T2125 summary as rows an accountant can paste into their software.
export const exportT2125ToCsv = (summary) => {
  if (!summary) return;
  const rows = [
    ["8299", "Gross business income", summary.gross_income],
    ...summary.lines.map((l) => [l.line, l.label, l.amount]),
    ["9368", "Total business expenses", summary.total_expenses],
    ["9369", "Net income (loss) before adjustments", summary.net_income],
    ["", "", ""],
    ["", "GST/HST collected (not income)", summary.gst_hst_collected],
    ["", "Business expenses not on a T2125 line yet", summary.unassigned_total],
  ];
  downloadCsv(
    `t2125-${summary.year}`,
    ["Line", "Description", "Amount"],
    rows.map(([line, label, amount]) => [line, label, amount === "" ? "" : Number(amount).toFixed(2)]),
  );
};

export const exportIncomesToCsv = (incomes) => {
  if (!incomes?.length) return;
  downloadCsv(
    "income",
    ["Date", "Type", "Client / from", "Description", "Amount (before GST/HST)", "GST/HST collected"],
    incomes.map((i) => [
      i.income_date || "",
      i.is_business === false ? "Personal" : "Business",
      i.client || "",
      i.description || "",
      i.amount || "0",
      i.gst_hst_collected ?? "",
    ]),
  );
};
