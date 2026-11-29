import { useState } from "react";
import { Pencil } from "lucide-react";
import Card, { Skeleton } from "./ui/Card";
import Modal from "./ui/Modal";
import { saveBudget } from "../api/api";
import { formatCurrency } from "../utils/format";
import { useToast } from "../context/ToastContext";

const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function BudgetRing({ budget, spent, token, onBudgetUpdated, loading }) {
  const [editing, setEditing] = useState(false);
  const budgetAmount = Number(budget?.amount || 0);
  const ratio = budgetAmount > 0 ? spent / budgetAmount : 0;
  const remaining = budgetAmount - spent;

  // Brand colour while on track, amber from 80 %, red when over.
  const tone =
    ratio > 1
      ? { stroke: "#e24b4a", text: "text-red-600 dark:text-red-400" }
      : ratio >= 0.8
        ? { stroke: "#ba7517", text: "text-amber-700 dark:text-amber-400" }
        : { stroke: "#1d9e75", text: "text-stone-500 dark:text-stone-400" };

  return (
    <Card className="flex flex-col items-center justify-center text-center">
      <div className="flex w-full items-center justify-between">
        <p className="text-sm text-stone-500 dark:text-stone-400">Monthly budget</p>
        {budget && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Edit budget"
            className="-mr-2 rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <Pencil size={15} />
          </button>
        )}
      </div>

      {loading ? (
        <Skeleton className="my-4 h-32 w-32 rounded-full" />
      ) : !budget ? (
        <div className="py-6">
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Set a monthly limit to see how much you have left.
          </p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-4 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"
          >
            Set budget
          </button>
        </div>
      ) : (
        <>
          <svg width="136" height="136" viewBox="0 0 120 120" className="mt-2" role="img">
            <title>{`${Math.round(ratio * 100)}% of budget used`}</title>
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              className="stroke-stone-100 dark:stroke-stone-800"
            />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={tone.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${Math.min(ratio, 1) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              transform="rotate(-90 60 60)"
              style={{ transition: "stroke-dasharray 400ms ease-out" }}
            />
            <text
              x="60"
              y="60"
              textAnchor="middle"
              className="fill-stone-900 text-[22px] font-semibold dark:fill-white"
            >
              {Math.round(ratio * 100)}%
            </text>
            <text x="60" y="78" textAnchor="middle" className="fill-stone-500 text-[11px]">
              of budget
            </text>
          </svg>
          <p className={`mt-2 text-sm tabular-nums ${tone.text}`}>
            {remaining >= 0
              ? `${formatCurrency(remaining)} left of ${formatCurrency(budgetAmount)}`
              : `${formatCurrency(-remaining)} over your ${formatCurrency(budgetAmount)} budget`}
          </p>
        </>
      )}

      <BudgetDialog
        key={editing ? "open" : "closed"}
        open={editing}
        initial={budget?.amount}
        token={token}
        onClose={() => setEditing(false)}
        onSaved={(saved) => {
          onBudgetUpdated(saved);
          setEditing(false);
        }}
      />
    </Card>
  );
}

function BudgetDialog({ open, initial, token, onClose, onSaved }) {
  const { showToast } = useToast();
  const [amount, setAmount] = useState(initial ? String(Number(initial)) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    setSaving(true);
    const data = await saveBudget(Math.round(value * 100) / 100, token);
    setSaving(false);
    if (data?.id) {
      showToast("Budget saved");
      onSaved(data);
    } else {
      setError(data?.error || "Couldn't save the budget. Try again.");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Monthly budget">
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="budget" className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300">
          How much do you want to spend at most each month?
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400">$</span>
          <input
            id="budget"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            autoFocus
            placeholder="2000"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-7 text-lg font-medium tabular-nums focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-stone-700 dark:bg-stone-800"
          />
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save budget"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
