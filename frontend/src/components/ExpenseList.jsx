import { ReceiptText } from "lucide-react";
import { Skeleton } from "./ui/Card";
import { formatCurrency } from "../utils/format";
import { formatDayLabel } from "../utils/dates";
import { getCategoryStyle, UNCATEGORIZED } from "../utils/categories";
import CategoryIcon from "./ui/CategoryIcon";
import { businessUseLabel } from "../utils/business";

// Expenses grouped under "Today", "Yesterday", "Thu, Nov 27"… with a daily total.
export default function ExpenseList({ expenses, loading, onSelect, emptyState }) {
  if (loading) return <ListSkeleton />;
  if (expenses.length === 0) return emptyState;

  return (
    <DayGroups items={expenses} dateKey="expense_date">
      {(e) => <ExpenseRow key={e.id} expense={e} onSelect={onSelect} />}
    </DayGroups>
  );
}

// Groups a newest-first list by day, with each day's total. Shared with IncomeList.
export function DayGroups({ items, dateKey, children: renderRow }) {
  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.date === item[dateKey]) last.items.push(item);
    else groups.push({ date: item[dateKey], items: [item] });
  }

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <section key={group.date}>
          <div className="mb-2 flex items-baseline justify-between px-1">
            <h3 className="text-xs font-medium tracking-wide text-stone-500 uppercase dark:text-stone-400">
              {formatDayLabel(group.date)}
            </h3>
            <span className="text-xs text-stone-400 tabular-nums">
              {formatCurrency(group.items.reduce((s, i) => s + Number(i.amount), 0))}
            </span>
          </div>
          <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
            {group.items.map(renderRow)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ExpenseRow({ expense, onSelect }) {
  const style = getCategoryStyle(expense.category_name ? expense.color : "gray");
  const useLabel = businessUseLabel(expense);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(expense)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/60"
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.chip}`}
          aria-hidden="true"
        >
          <CategoryIcon name={expense.category_name} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-stone-900 dark:text-stone-100">
            {expense.description || expense.category_name || "Expense"}
          </span>
          <span className="block text-xs text-stone-500 dark:text-stone-400">
            {expense.category_name || UNCATEGORIZED}
            {useLabel && (
              <span
                className={`ml-1.5 rounded px-1.5 py-px text-[11px] font-medium ${
                  useLabel === "Personal"
                    ? "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                    : "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200"
                }`}
              >
                {useLabel}
              </span>
            )}
          </span>
        </span>
        <span className="text-[15px] font-semibold text-stone-900 tabular-nums dark:text-stone-100">
          {formatCurrency(expense.amount)}
        </span>
      </button>
    </li>
  );
}

export function ListSkeleton() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-4 dark:border-stone-800 dark:bg-stone-900">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 py-3.5">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center dark:border-stone-700 dark:bg-stone-900">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <ReceiptText size={22} />
      </div>
      <p className="font-medium text-stone-900 dark:text-stone-100">{title}</p>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
