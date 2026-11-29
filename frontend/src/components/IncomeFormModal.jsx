import { useState } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import { inputClass, labelClass } from "./ui/form";
import { toLocalDateString } from "../utils/dates";

const money = (value) => Math.round(Number(value) * 100) / 100;

// Add (income = null) or edit a client payment. The amount is before GST/HST,
// because that's the figure the $30,000 small-supplier threshold counts.
export default function IncomeFormModal({ open, income, onClose, onSubmit, onDelete }) {
  const isEdit = Boolean(income);
  const [amount, setAmount] = useState(income ? String(Number(income.amount)) : "");
  const [gst, setGst] = useState(
    income?.gst_hst_collected != null ? String(Number(income.gst_hst_collected)) : "",
  );
  const [client, setClient] = useState(income?.client || "");
  const [description, setDescription] = useState(income?.description || "");
  const [date, setDate] = useState(income?.income_date || toLocalDateString());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
    if (!date) {
      setError("Pick a date.");
      return;
    }

    setSaving(true);
    const result = await onSubmit({
      amount: money(value),
      gst_hst_collected: tax === null ? null : money(tax),
      client: client.trim(),
      description: description.trim(),
      income_date: date,
    });
    setSaving(false);

    if (result?.error) setError(result.error);
  };

  const clearError = () => setError("");

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit income" : "Add income"}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
          <div>
            <label htmlFor="income-amount" className={labelClass}>
              Amount
            </label>
            <MoneyInput
              id="income-amount"
              autoFocus
              value={amount}
              onChange={(v) => {
                setAmount(v);
                clearError();
              }}
              large
            />
          </div>
          <div>
            <label htmlFor="income-gst" className={labelClass}>
              GST/HST <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <MoneyInput
              id="income-gst"
              value={gst}
              onChange={(v) => {
                setGst(v);
                clearError();
              }}
            />
          </div>
        </div>
        <p className="-mt-2 text-xs text-stone-500 dark:text-stone-400">
          Enter the amount before tax. Add GST/HST only if you charged it on the invoice.
        </p>

        <div>
          <label htmlFor="income-client" className={labelClass}>
            Client
          </label>
          <input
            id="income-client"
            type="text"
            maxLength={200}
            placeholder="Acme Inc."
            value={client}
            onChange={(e) => setClient(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
          <div>
            <label htmlFor="income-description" className={labelClass}>
              Description
            </label>
            <input
              id="income-description"
              type="text"
              maxLength={500}
              placeholder="Logo design, invoice #12"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="income-date" className={labelClass}>
              Date paid
            </label>
            <input
              id="income-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                clearError();
              }}
              className={inputClass}
            />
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
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add income"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function MoneyInput({ id, value, onChange, autoFocus = false, large = false }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400">
        $
      </span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        autoFocus={autoFocus}
        placeholder="0.00"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} pl-7 tabular-nums ${large ? "text-lg font-medium" : ""}`}
      />
    </div>
  );
}
