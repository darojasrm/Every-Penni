import { useState, useContext } from "react";
import { updateExpense, deleteExpense } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { formatCurrency } from "../utils/format";

export default function ExpenseItem({ expense, categories, onRefresh }) {
  const { token } = useContext(AuthContext);

  const [isEditing, setIsEditing] = useState(false);
  const [amount, setAmount] = useState(expense.amount);
  const [description, setDescription] = useState(expense.description || "");
  const [date, setDate] = useState(expense.expense_date);
  const [categoryId, setCategoryId] = useState(expense.category_id || "");

  const [busy, setBusy] = useState(false);

  const handleUpdate = async () => {
    setBusy(true);
    const data = await updateExpense(
      expense.id,
      {
        amount: parseFloat(amount),
        description,
        expense_date: date,
        category_id: categoryId || null,
      },
      token,
    );
    setBusy(false);

    if (data?.error) {
      alert(data.error);
      return;
    }

    setIsEditing(false);
    onRefresh();
  };

  const handleDelete = async () => {
    const label = expense.description || "this expense";
    if (!window.confirm(`Delete "${label}"? This can't be undone.`)) return;

    setBusy(true);
    const data = await deleteExpense(expense.id, token);
    setBusy(false);

    if (data?.error) {
      alert(data.error);
      return;
    }

    onRefresh();
  };

  const categoryColorMap = {
    red: "bg-red-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    yellow: "bg-yellow-500",
    gray: "bg-gray-500",
    green: "bg-green-500",
    orange: "bg-orange-500",
    black: "bg-black",
  };

  const inputClasses =
    "w-full border border-gray-300 dark:border-gray-600 p-3 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 transition-colors">
      {isEditing ? (
        <div className="flex flex-col gap-3 w-full">
          <input
            className={inputClasses}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <input
            className={inputClasses}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            className={inputClasses}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <select
            className={inputClasses}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">No category</option>

            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              className="w-full sm:w-auto bg-emerald-500 text-white px-4 py-2 rounded hover:bg-emerald-600 transition"
              onClick={handleUpdate}
              disabled={busy}
            >
              Save
            </button>

            <button
              className="w-full sm:w-auto bg-gray-400 dark:bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-500 dark:hover:bg-gray-600 transition"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 dark:text-white break-words">
              {expense.description || "No description"}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="text-sm text-gray-500 dark:text-gray-300">
                {expense.expense_date}
              </p>

              {expense.category_name && (
                <span
                  className={`inline-block text-white px-2 py-1 rounded text-xs ${
                    categoryColorMap[expense.color] || "bg-gray-500"
                  }`}
                >
                  {expense.category_name}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-lg font-bold text-gray-700 dark:text-gray-100">
              {formatCurrency(expense.amount)}
            </p>

            <div className="flex gap-4">
              <button
                className="text-emerald-500 dark:text-emerald-400 hover:underline"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </button>

              <button
                className="text-red-500 dark:text-red-400 hover:underline"
                onClick={handleDelete}
                disabled={busy}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
