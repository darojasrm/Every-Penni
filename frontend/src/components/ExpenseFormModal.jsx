import { useState } from "react";
import CategoryOptions from "./ui/CategoryOptions";
import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import MoneyInput from "./ui/MoneyInput";
import { inputClass, labelClass } from "./ui/form";
import { toLocalDateString } from "../utils/dates";

const money = (value) => Math.round(Number(value) * 100) / 100;

const USE_OPTIONS = [
  { value: "business", label: "Business" },
  { value: "personal", label: "Personal" },
  { value: "partly", label: "Partly" },
];

const useFromPct = (pct) => (pct == null || pct === 100 ? "business" : pct === 0 ? "personal" : "partly");

// Add (expense = null) or edit an existing expense. `key` on the parent resets
// the form between different expenses.
export default function ExpenseFormModal({
  open,
  expense,
  categories,
  onClose,
  onSubmit,
  onDelete,
  // Personal mode: no GST/HST or business/personal fields.
  showBusinessFields = true,
  // What a new expense starts as: 100 = business, 0 = personal.
  defaultBusinessPct = 100,
}) {
  const isEdit = Boolean(expense);
  const startPct = expense ? expense.business_use_pct : defaultBusinessPct;
  const [amount, setAmount] = useState(expense ? String(Number(expense.amount)) : "");
  const [gst, setGst] = useState(
    expense?.gst_hst_paid != null ? String(Number(expense.gst_hst_paid)) : "",
  );
  const [description, setDescription] = useState(expense?.description || "");
  const [date, setDate] = useState(expense?.expense_date || toLocalDateString());
  const [categoryId, setCategoryId] = useState(expense?.category_id || "");
  const [use, setUse] = useState(useFromPct(startPct));
  const [partlyPct, setPartlyPct] = useState(
    useFromPct(startPct) === "partly" ? String(startPct) : "50",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const clearError = () => setError("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    const tax = gst === "" ? null : Number(gst);
    if (tax !== null && (!Number.isFinite(tax) || tax < 0 || tax > value)) {
      setError("GST/HST must be between 0 and the amount.");
      return;
    }
    const pct = use === "business" ? 100 : use === "personal" ? 0 : Number(partlyPct);
    if (use === "partly" && (!Number.isInteger(pct) || pct < 1 || pct > 99)) {
      setError("Business share must be a whole number from 1 to 99%.");
      return;
    }
    if (!date) {
      setError("Pick a date.");
      return;
    }

    setSaving(true);
    const result = await onSubmit({
      amount: money(value),
      gst_hst_paid: tax === null ? null : money(tax),
      business_use_pct: pct,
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
        <div
          className={
            showBusinessFields ? "grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3" : undefined
          }
        >
          <div>
            <label htmlFor="amount" className={labelClass}>
              Amount
            </label>
            <MoneyInput
              id="amount"
              autoFocus
              large
              value={amount}
              onChange={(v) => {
                setAmount(v);
                clearError();
              }}
            />
          </div>
          {showBusinessFields && (
            <div>
              <label htmlFor="gst-paid" className={labelClass}>
                GST/HST
              </label>
              <MoneyInput
                id="gst-paid"
                placeholder="Optional"
                value={gst}
                onChange={(v) => {
                  setGst(v);
                  clearError();
                }}
              />
            </div>
          )}
        </div>
        {showBusinessFields && (
          <p className="-mt-2 text-xs text-stone-500 dark:text-stone-400">
            Enter the total you paid. GST/HST is the tax shown on the receipt, if any.
          </p>
        )}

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
                clearError();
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
              <CategoryOptions categories={categories} />
            </select>
          </div>
        </div>

        {showBusinessFields && (
          <fieldset>
            <legend className={labelClass}>Used for</legend>
            <div className="flex rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
              {USE_OPTIONS.map((o) => (
                <label
                  key={o.value}
                  className={`flex-1 cursor-pointer rounded-md px-2 py-1.5 text-center text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                    use === o.value
                      ? "bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white"
                      : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="use"
                    value={o.value}
                    checked={use === o.value}
                    onChange={() => {
                      setUse(o.value);
                      clearError();
                    }}
                    className="sr-only"
                  />
                  {o.label}
                </label>
              ))}
            </div>
            {use === "partly" && (
              <div className="mt-2.5 flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
                <label htmlFor="business-pct" className="whitespace-nowrap">
                  Business share
                </label>
                <div className="relative w-24">
                  <input
                    id="business-pct"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="99"
                    step="1"
                    value={partlyPct}
                    onChange={(e) => {
                      setPartlyPct(e.target.value);
                      clearError();
                    }}
                    className={`${inputClass} pr-7 tabular-nums`}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-stone-400">
                    %
                  </span>
                </div>
                <span className="hidden text-xs text-stone-500 sm:inline dark:text-stone-400">
                  e.g. a phone you use 30% for work
                </span>
              </div>
            )}
          </fieldset>
        )}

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
