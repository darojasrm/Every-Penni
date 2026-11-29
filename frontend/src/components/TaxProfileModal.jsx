import { useState } from "react";
import { Info } from "lucide-react";
import Modal from "./ui/Modal";
import { inputClass, labelClass } from "./ui/form";
import { PROVINCES, SMALL_SUPPLIER_LIMIT, findProvince, taxLabel } from "../utils/tax";

// "$30,000" (no cents)
const thresholdLabel = `$${SMALL_SUPPLIER_LIMIT.toLocaleString("en-CA")}`;
// Province and GST/HST registration. `key` on the parent resets it when reopened.
export default function TaxProfileModal({ open, profile, onClose, onSave }) {
  const [province, setProvince] = useState(profile?.province || "");
  const [registered, setRegistered] = useState(Boolean(profile?.gst_hst_registered));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selected = findProvince(province);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const result = await onSave({ province: province || null, gst_hst_registered: registered });
    setSaving(false);
    if (result?.error) setError(result.error);
  };

  return (
    <Modal open={open} onClose={onClose} title="Tax profile">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="province" className={labelClass}>
            Province or territory
          </label>
          <select
            id="province"
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setError("");
            }}
            className={inputClass}
          >
            <option value="">Not set</option>
            {PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
          {selected && (
            <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400">
              Sales tax here: {taxLabel(selected)}
              {selected.otherTax ? `, plus ${selected.otherTax}` : ""}.
            </p>
          )}
        </div>

        <fieldset>
          <legend className={labelClass}>Do you have a GST/HST number?</legend>
          <div className="flex rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
            {[
              { value: true, label: "Yes" },
              { value: false, label: "No" },
            ].map((o) => (
              <label
                key={String(o.value)}
                className={`flex-1 cursor-pointer rounded-md px-2 py-1.5 text-center text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                  registered === o.value
                    ? "bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white"
                    : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="registered"
                  checked={registered === o.value}
                  onChange={() => setRegistered(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex gap-2.5 rounded-lg bg-stone-50 p-3 text-sm text-stone-600 dark:bg-stone-800/60 dark:text-stone-300">
          <Info size={16} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-400" />
          <p>
            {registered
              ? selected
                ? `You add ${taxLabel(selected)} to your invoices. Every Penni will suggest it when you log income.`
                : "Pick your province so Every Penni knows which rate you charge."
              : `You don't charge GST/HST yet. You have to register once your income passes ${thresholdLabel} in four consecutive quarters.`}
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-1">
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
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
