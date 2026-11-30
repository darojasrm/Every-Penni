import { BriefcaseBusiness, Wallet } from "lucide-react";
import { DayGroups, ListSkeleton } from "./ExpenseList";
import { formatCurrency } from "../utils/format";

// Client payments grouped by the day they were paid, like the expense list.
// showKind: label personal entries (used in "both" mode, where both kinds mix).
export default function IncomeList({ incomes, loading, onSelect, emptyState, showKind = false }) {
  if (loading) return <ListSkeleton />;
  if (incomes.length === 0) return emptyState;

  return (
    <DayGroups items={incomes} dateKey="income_date">
      {(income) => (
        <IncomeRow key={income.id} income={income} onSelect={onSelect} showKind={showKind} />
      )}
    </DayGroups>
  );
}

function IncomeRow({ income, onSelect, showKind }) {
  const business = income.is_business !== false;
  const Icon = business ? BriefcaseBusiness : Wallet;
  const title = income.client || income.description || "Income";
  const subtitle = [
    showKind && !business ? "Personal" : null,
    income.client ? income.description : null,
    gstLabel(income),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(income)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/60"
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
          aria-hidden="true"
        >
          <Icon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-stone-900 dark:text-stone-100">
            {title}
          </span>
          <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
            {subtitle || (business ? "Client payment" : "Personal income")}
          </span>
        </span>
        <span className="text-[15px] font-semibold text-brand-700 tabular-nums dark:text-brand-300">
          +{formatCurrency(income.amount)}
        </span>
      </button>
    </li>
  );
}

const gstLabel = (income) =>
  income.gst_hst_collected != null && Number(income.gst_hst_collected) > 0
    ? `+ ${formatCurrency(income.gst_hst_collected)} GST/HST`
    : null;
