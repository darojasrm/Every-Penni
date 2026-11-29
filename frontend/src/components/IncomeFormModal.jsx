import { useState } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import { inputClass, labelClass } from "./ui/form";
import MoneyInput from "./ui/MoneyInput";
import { toLocalDateString } from "../utils/dates";
import { formatCurrency } from "../utils/format";
import { taxLabel } from "../utils/tax";

const money = (value) => Math.round(Number(value) * 100) / 100;

// Add (income = null) or edit a client payment. The amount is before GST/HST,
// because that's the figure the $30,000 small-supplier threshold counts.
// `chargedTax` = the user's province entry when they're registered (e.g. 13% HST),
// used to offer a one-tap GST/HST amount. null = no suggestion.
export default function IncomeFormModal({ open, income, chargedTax, onClose, onSubmit, onDelete }) {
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

  // e.g. $1,000 at 13% HST -> 130. Hidden until there's a valid amount.
  const amountValue = Number(amount);
  const suggestedTax =
    chargedTax && amount !== "" && Number.isFinite(amountValue) && amountValue > 0
      ? money(amountValue * chargedTax.rate)
      : null;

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
              GST/HST
            </label>
            <MoneyInput
              id="income-gst"
              placeholder="Optional"
              value={gst}
              onChange={(v) => {
                setGst(v);
                clearError();
              }}
            />
          </div>
        </div>
        <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
          <p>Enter the amount before tax. Add GST/HST only if you charged it on the invoice.</p>
          {suggestedTax !== null && (
            <button
              type="button"
              onClick={() => {
                setGst(String(suggestedTax));
                clearError();
              }}
              className="shrink-0 rounded-md bg-brand-50 px-2 py-1 font-medium text-brand-800 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-200 dark:hover:bg-brand-500/25"
            >
              Add {taxLabel(chargedTax)}: {formatCurrency(suggestedTax)}
            </button>
          )}
        </div>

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
