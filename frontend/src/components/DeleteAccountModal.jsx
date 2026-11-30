import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "./ui/Modal";
import { inputClass, labelClass } from "./ui/form";

// Permanent account deletion. Asks for the password so a borrowed, unlocked
// laptop can't wipe someone's records with one click.
export default function DeleteAccountModal({ open, onClose, onDelete, onDownload }) {
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError("Enter your password to confirm.");
      return;
    }
    setDeleting(true);
    const result = await onDelete(password);
    setDeleting(false);
    if (result?.error) setError(result.error);
  };

  return (
    <Modal open={open} onClose={onClose} title="Delete your account?">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-500/10 dark:text-red-200">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <p>
            This permanently deletes your account and everything in it: income, expenses, budgets
            and settings. It can't be undone.
          </p>
        </div>

        <p className="text-sm text-stone-600 dark:text-stone-300">
          Want a copy first?{" "}
          <button
            type="button"
            onClick={onDownload}
            className="font-medium text-brand-700 underline dark:text-brand-300"
          >
            Download my data
          </button>
        </p>

        <div>
          <label htmlFor="delete-password" className={labelClass}>
            Your password
          </label>
          <input
            id="delete-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            className={inputClass}
          />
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
            disabled={deleting}
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete my account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
