import { useEffect, useState } from "react";
import { saveBudget } from "../api/api";
import { formatCurrency } from "../utils/format";

export default function BudgetCard({
  budget,
  expenses,
  token,
  onBudgetUpdated,
}) {
  const [amount, setAmount] = useState(budget?.amount || "");
  const [editing, setEditing] = useState(!budget);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (budget) {
      setAmount(budget.amount || "");
      setEditing(false);
    }
  }, [budget]);

  const monthlySpent = expenses.reduce(
    (sum, exp) => sum + Number(exp.amount),
    0,
  );

  const budgetAmount = Number(budget?.amount || 0);
  const remaining = budgetAmount - monthlySpent;

  const progress =
    budgetAmount > 0 ? Math.min((monthlySpent / budgetAmount) * 100, 100) : 0;

  const isOverBudget = budgetAmount > 0 && monthlySpent > budgetAmount;
  const isNearLimit = budgetAmount > 0 && progress >= 80 && !isOverBudget;

  const handleSave = async () => {
    if (!amount || Number(amount) < 0) return;

    try {
      setLoading(true);

      const data = await saveBudget(Number(amount), token);

      if (data.id) {
        onBudgetUpdated(data);
        setEditing(false);
      } else {
        alert(data.error || "Error saving budget");
      }
    } finally {
      setLoading(false);
    }
  };

  const barColor = isOverBudget
    ? "bg-red-500"
    : isNearLimit
      ? "bg-yellow-500"
      : "bg-emerald-500";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 mb-6 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Monthly Budget
          </h3>

          <p className="text-sm text-gray-500 dark:text-gray-300">
            Track spending against your monthly limit.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-emerald-600 dark:text-emerald-400 hover:underline text-sm font-medium"
          >
            Edit Budget
          </button>
        )}
      </div>

      {editing ? (
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min="0"
            placeholder="Enter monthly budget"
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-emerald-500 text-white px-5 py-3 rounded-lg hover:bg-emerald-600 transition disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save"}
          </button>

          {budget && (
            <button
              onClick={() => {
                setEditing(false);
                setAmount(budget.amount);
              }}
              className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-5 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Cancel
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <MiniStat label="Budget" value={formatCurrency(budgetAmount)} />
            <MiniStat label="Spent" value={formatCurrency(monthlySpent)} />
            <MiniStat
              label={remaining >= 0 ? "Remaining" : "Over Budget"}
              value={formatCurrency(Math.abs(remaining))}
              danger={remaining < 0}
            />
          </div>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
            <div
              className={`${barColor} h-3 rounded-full transition-all`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <p
            className={`text-sm mt-3 ${
              isOverBudget
                ? "text-red-600 dark:text-red-400"
                : isNearLimit
                  ? "text-yellow-600 dark:text-yellow-400"
                  : "text-gray-500 dark:text-gray-300"
            }`}
          >
            {isOverBudget
              ? "You have exceeded your monthly budget."
              : isNearLimit
                ? "You are close to your monthly budget limit."
                : "You are within your monthly budget."}
          </p>
        </>
      )}
    </div>
  );
}

function MiniStat({ label, value, danger = false }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 transition-colors">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>

      <p
        className={`text-xl font-bold ${
          danger
            ? "text-red-600 dark:text-red-400"
            : "text-gray-800 dark:text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
