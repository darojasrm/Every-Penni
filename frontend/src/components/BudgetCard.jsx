import { useState } from "react";
import { saveBudget } from "../api/api";

export default function BudgetCard({
  budget,
  expenses,
  token,
  onBudgetUpdated,
}) {
  const [amount, setAmount] = useState(budget?.amount || "");
  const [editing, setEditing] = useState(!budget);
  const [loading, setLoading] = useState(false);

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
    <div className="bg-white rounded-xl shadow p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Monthly Budget
          </h3>
          <p className="text-sm text-gray-500">
            Track spending against your monthly limit.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-emerald-600 hover:underline text-sm font-medium"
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
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
              className="bg-gray-200 text-gray-700 px-5 py-3 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <MiniStat label="Budget" value={`$${budgetAmount.toFixed(2)}`} />
            <MiniStat label="Spent" value={`$${monthlySpent.toFixed(2)}`} />
            <MiniStat
              label={remaining >= 0 ? "Remaining" : "Over Budget"}
              value={`$${Math.abs(remaining).toFixed(2)}`}
              danger={remaining < 0}
            />
          </div>

          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`${barColor} h-3 rounded-full transition-all`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <p
            className={`text-sm mt-3 ${
              isOverBudget
                ? "text-red-600"
                : isNearLimit
                  ? "text-yellow-600"
                  : "text-gray-500"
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
    <div className="bg-gray-50 rounded-lg p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p
        className={`text-xl font-bold ${
          danger ? "text-red-600" : "text-gray-800"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
