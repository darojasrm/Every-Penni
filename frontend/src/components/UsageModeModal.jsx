import { useState } from "react";
import { Briefcase, Check, Layers, Wallet } from "lucide-react";
import Modal from "./ui/Modal";
import { USAGE_OPTIONS } from "../utils/usage";

const ICONS = { personal: Wallet, business: Briefcase, both: Layers };

// "How will you use Every Penni?" Shown once after login while the profile has
// no usage mode, and from the account menu to change it later.
export default function UsageModeModal({ open, current, required = false, onClose, onSave }) {
  const [choice, setChoice] = useState(current || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!choice) {
      setError("Pick one to continue.");
      return;
    }
    setSaving(true);
    const result = await onSave(choice);
    setSaving(false);
    if (result?.error) setError(result.error);
  };

  return (
    <Modal
      open={open}
      // The first time it has to be answered; later it can be closed.
      dismissible={!required}
      onClose={onClose}
      title="How will you use Every Penni?"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Usage</legend>
          {USAGE_OPTIONS.map((o) => {
            const Icon = ICONS[o.value];
            const selected = choice === o.value;
            return (
              <label
                key={o.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                  selected
                    ? "border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-500/10"
                    : "border-stone-200 hover:border-stone-300 dark:border-stone-700 dark:hover:border-stone-600"
                }`}
              >
                <input
                  type="radio"
                  name="usage"
                  value={o.value}
                  checked={selected}
                  onChange={() => {
                    setChoice(o.value);
                    setError("");
                  }}
                  className="sr-only"
                />
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    selected
                      ? "bg-brand-600 text-white"
                      : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                  }`}
                  aria-hidden="true"
                >
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{o.title}</span>
                  <span className="block text-sm text-stone-500 dark:text-stone-400">{o.body}</span>
                </span>
                {selected && <Check size={18} className="mt-1 shrink-0 text-brand-600" />}
              </label>
            );
          })}
        </fieldset>

        <p className="text-xs text-stone-500 dark:text-stone-400">
          You can change this any time from the account menu. Nothing you've logged is deleted.
        </p>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          {!required && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : required ? "Continue" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
