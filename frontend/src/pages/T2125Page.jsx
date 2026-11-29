import { useContext, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Download, Info, Printer } from "lucide-react";
import { getT2125 } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import Card, { Skeleton } from "../components/ui/Card";
import { formatCurrency } from "../utils/format";
import { exportT2125ToCsv } from "../utils/exportCsv";

// A draft of the numbers for form T2125 (Statement of Business or Professional
// Activities) for one calendar year, built from what the user has logged.
export default function T2125Page({ onBack }) {
  const { token } = useContext(AuthContext);
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  // Remembers which year it was loaded for, so changing year shows the skeleton.
  const [result, setResult] = useState({ year: null, data: null, error: "" });
  const loading = result.year !== year;
  const summary = loading ? null : result.data;

  useEffect(() => {
    if (!token) return;
    let stale = false;
    getT2125(token, year).then((data) => {
      if (stale) return;
      setResult({ year, data: data?.error ? null : data, error: data?.error || "" });
    });
    return () => {
      stale = true;
    };
  }, [token, year]);

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 pt-5 pb-16">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <ArrowLeft size={16} />
          Dashboard
        </button>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="t2125-year" className="sr-only">
            Year
          </label>
          <select
            id="t2125-year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
          >
            {[thisYear, thisYear - 1, thisYear - 2].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => exportT2125ToCsv(summary)}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-40 dark:border-stone-700 dark:hover:bg-stone-800"
          >
            <Download size={16} />
            CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-40 dark:border-stone-700 dark:hover:bg-stone-800"
          >
            <Printer size={16} />
            Print
          </button>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">T2125 summary for {year}</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Statement of Business or Professional Activities, from what you've logged.
        </p>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-100">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        Draft for your records. Have an accountant check the lines and amounts before you file;
        this isn't tax advice.
      </p>

      {result.error && !loading && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {result.error}
        </p>
      )}

      {loading ? (
        <Card>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
        </Card>
      ) : (
        summary && <Summary summary={summary} />
      )}
    </main>
  );
}

function Summary({ summary }) {
  return (
    <>
      <Card className="p-0">
        <Row line="8299" label="Gross business income" amount={summary.gross_income} strong />
        {summary.gst_hst_collected > 0 && (
          <p className="px-5 pb-3 text-xs text-stone-500 dark:text-stone-400">
            Before tax. You also collected {formatCurrency(summary.gst_hst_collected)} of GST/HST,
            which belongs to the CRA and isn't income.
          </p>
        )}
      </Card>

      <Card className="p-0">
        <h2 className="px-5 pt-4 pb-2 text-sm font-medium">Business expenses (Part 5)</h2>
        {summary.lines.length === 0 ? (
          <p className="px-5 pb-4 text-sm text-stone-500 dark:text-stone-400">
            No business expenses in a T2125 category this year.
          </p>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {summary.lines.map((l) => (
              <Row
                key={l.line}
                line={l.line}
                label={l.label}
                note={
                  l.amount !== l.business_amount
                    ? `${l.categories.join(", ")} · ${formatCurrency(l.business_amount)} spent, deductible part shown`
                    : l.categories.join(", ")
                }
                amount={l.amount}
              />
            ))}
          </div>
        )}
        <div className="border-t border-stone-200 dark:border-stone-700">
          <Row line="9368" label="Total business expenses" amount={summary.total_expenses} strong />
        </div>
      </Card>

      <Card className="p-0">
        <Row
          line="9369"
          label="Net income (loss) before adjustments"
          amount={summary.net_income}
          strong
          large
        />
      </Card>

      {summary.unassigned_total > 0 && (
        <Card className="border-amber-200 dark:border-amber-900/60">
          <h2 className="flex items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-200">
            <AlertTriangle size={16} />
            {formatCurrency(summary.unassigned_total)} of business expenses aren't on the form yet
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
            They're marked as business but have an everyday category (or none). Give them a business
            category, e.g. Food → Meals with clients, or mark them as personal.
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {summary.unassigned.map((u) => (
              <li key={u.category} className="flex justify-between gap-3">
                <span>
                  {u.category}{" "}
                  <span className="text-stone-400">
                    ({u.count} {u.count === 1 ? "expense" : "expenses"})
                  </span>
                </span>
                <span className="tabular-nums">{formatCurrency(u.amount)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <Info size={16} className="text-brand-600 dark:text-brand-400" />
          How these numbers are worked out
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-600 dark:text-stone-300">
          <li>Only the business share of each expense counts; personal expenses are left out.</li>
          <li>Meals with clients count at 50%, as the CRA allows.</li>
          {summary.gst_hst_registered ? (
            <li>
              You're registered for GST/HST, so the tax you paid is left out of each expense: you
              claim it back as input tax credits instead.
            </li>
          ) : (
            <li>You're not registered for GST/HST, so the tax you paid counts as part of the expense.</li>
          )}
          <li>
            Not included yet: capital cost allowance (equipment over a few hundred dollars), and the
            extra rules for vehicle (log book) and home office (share of your home).
          </li>
        </ul>
      </Card>
    </>
  );
}

function Row({ line, label, note, amount, strong = false, large = false }) {
  return (
    <div className="flex items-baseline gap-3 px-5 py-3">
      <span className="w-12 shrink-0 text-xs text-stone-400 tabular-nums">{line}</span>
      <span className="min-w-0 flex-1">
        <span className={`block ${strong ? "font-medium" : ""}`}>{label}</span>
        {note && <span className="block text-xs text-stone-500 dark:text-stone-400">{note}</span>}
      </span>
      <span
        className={`tabular-nums ${strong ? "font-semibold" : ""} ${large ? "text-xl" : ""} ${
          amount < 0 ? "text-red-600 dark:text-red-400" : ""
        }`}
      >
        {formatCurrency(amount)}
      </span>
    </div>
  );
}
