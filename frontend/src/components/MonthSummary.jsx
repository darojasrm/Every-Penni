import { TrendingDown, TrendingUp } from "lucide-react";
import Card, { Skeleton } from "./ui/Card";
import { formatCurrency } from "../utils/format";
import { monthName, toLocalDateString } from "../utils/dates";

// This month's total, a comparison with the same days of last month,
// and one bar per day so far.
export default function MonthSummary({ expenses, previousTotal, loading }) {
  const now = new Date();
  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const byDay = {};
  for (const e of expenses) {
    byDay[e.expense_date] = (byDay[e.expense_date] || 0) + Number(e.amount);
  }

  const days = [];
  for (let d = 1; d <= now.getDate(); d++) {
    const key = toLocalDateString(new Date(now.getFullYear(), now.getMonth(), d));
    days.push({ key, day: d, total: byDay[key] || 0 });
  }
  const max = Math.max(...days.map((d) => d.total), 1);

  return (
    <Card className="flex flex-col">
      <p className="text-sm text-stone-500 dark:text-stone-400">Spent in {monthName(now)}</p>

      {loading ? (
        <Skeleton className="mt-2 h-9 w-44" />
      ) : (
        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
          {formatCurrency(total)}
        </p>
      )}

      <Comparison total={total} previousTotal={previousTotal} loading={loading} now={now} />

      <div
        className="mt-5 flex h-20 items-end gap-[3px]"
        role="img"
        aria-label={`Daily spending this month, highest day ${formatCurrency(max)}`}
      >
        {days.map((d) => (
          <div
            key={d.key}
            title={`${monthName(now).slice(0, 3)} ${d.day}: ${formatCurrency(d.total)}`}
            className={`flex-1 rounded-t-[3px] ${
              d.total === 0
                ? "bg-stone-100 dark:bg-stone-800"
                : d.day === now.getDate()
                  ? "bg-brand-500"
                  : "bg-brand-200 dark:bg-brand-800"
            }`}
            style={{ height: d.total === 0 ? "4%" : `${Math.max((d.total / max) * 100, 6)}%` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-stone-400">
        <span>
          {monthName(now).slice(0, 3)} 1
        </span>
        <span>Today</span>
      </div>
    </Card>
  );
}

function Comparison({ total, previousTotal, loading, now }) {
  if (loading || previousTotal === null) return <div className="mt-1 h-5" />;

  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const period = `${monthName(prevMonth).slice(0, 3)} 1–${now.getDate()}`;

  if (previousTotal === 0) {
    return (
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
        Nothing logged for {period}
      </p>
    );
  }

  const change = ((total - previousTotal) / previousTotal) * 100;
  const less = change <= 0;
  const Icon = less ? TrendingDown : TrendingUp;

  return (
    <p
      className={`mt-1 flex items-center gap-1 text-sm ${
        less ? "text-brand-700 dark:text-brand-300" : "text-amber-700 dark:text-amber-400"
      }`}
    >
      <Icon size={15} />
      {Math.abs(Math.round(change))}% {less ? "less" : "more"} than {period}
    </p>
  );
}
