import { useState } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import { toLocalDateString } from "../utils/dates";

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-[15px] text-stone-900 placeholder-stone-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-white";

const labelClass = "mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300";

// Add (expense = null) or edit an existing expense. `key` on the parent resets
// the form between different expenses.
export default function ExpenseFormModal({
  open,
  expense,
  categories,
  onClose,
  onSubmit,
  onDelete,
}) {
  const isEdit = Boolean(expense);
  const [amount, setAmount] = useState(expense ? String(Number(expense.amount)) : "");
  const [description, setDescription] = useState(expense?.description || "");
  const [date, setDate] = useState(expense?.expense_date || toLocalDateString());
  const [categoryId, setCategoryId] = useState(expense?.category_id || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    if (!date) {
      setError("Pick a date.");
      return;
    }

    setSaving(true);
    const result = await onSubmit({
      amount: Math.round(value * 100) / 100,
      description: description.trim(),
      expense_date: date,
      category_id: categoryId || null,
    });
    setSaving(false);

    if (result?.error) setError(result.error);
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit expense" : "Add expense"}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="amount" className={labelClass}>
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400">
              $
            </span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              autoFocus
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              className={`${inputClass} pl-7 text-lg font-medium tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description
          </label>
          <input
            id="description"
            type="text"
            maxLength={500}
            placeholder="Coffee with a client"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="date" className={labelClass}>
              Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError("");
              }}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="category" className={labelClass}>
              Category
            </label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              <option value="">None</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          {isEdit && (
            <button
              type="button"
              onClick={onDelete}
              className="mr-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`${isEdit ? "" : "ml-auto "}rounded-lg px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
