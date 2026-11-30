import { Plus } from "lucide-react";
import Card, { Skeleton } from "./ui/Card";
import { formatCurrency } from "../utils/format";
import { monthName } from "../utils/dates";

// Three numbers for the current month.
// variant "business": business income, business costs and earned. Only the
//   business share of each expense counts (a phone used 30 % for work counts
//   30 %), so "earned" is close to the business profit the T2125 asks for.
// variant "personal": all income, all spending and what's left (saved).
export default function MonthMoney({ income, expenses, loading, onAddIncome, variant = "business" }) {
  const earned = income - expenses;
  const personal = variant === "personal";

  return (
    <Card className="p-0">
      <h2 className="sr-only">{monthName()} totals</h2>
      <dl className="grid grid-cols-3 divide-x divide-stone-100 dark:divide-stone-800">
        <Stat label="Income" loading={loading}>
          {income === 0 && !loading ? (
            <button
              type="button"
              onClick={onAddIncome}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
            >
              <Plus size={14} strokeWidth={2.5} />
              Add<span className="hidden sm:inline"> income</span>
            </button>
          ) : (
            <span className="text-brand-700 dark:text-brand-300">{formatCurrency(income)}</span>
          )}
        </Stat>
        <Stat
          label={personal ? "Spent" : "Business costs"}
          shortLabel={personal ? undefined : "Costs"}
          loading={loading}
        >
          {formatCurrency(expenses)}
        </Stat>
        <Stat label={personal ? "Saved" : "Earned"} loading={loading}>
          <span className={earned < 0 ? "text-red-600 dark:text-red-400" : ""}>
            {earned < 0 ? "−" : ""}
            {formatCurrency(Math.abs(earned))}
          </span>
        </Stat>
      </dl>
    </Card>
  );
}

function Stat({ label, shortLabel, loading, children }) {
  return (
    <div className="px-4 py-3.5 sm:px-5">
      <dt className="text-xs text-stone-500 sm:text-sm dark:text-stone-400">
        {shortLabel ? (
          <>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          label
        )}{" "}
        <span className="hidden sm:inline">in {monthName()}</span>
      </dt>
      <dd className="mt-0.5 text-base font-semibold tracking-tight tabular-nums sm:text-xl">
        {loading ? <Skeleton className="mt-1 h-6 w-20" /> : children}
      </dd>
    </div>
  );
}
