import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Native <dialog>: the browser handles Escape, focus trapping and the
// backdrop, which is more reliable than a hand-made overlay.
// dismissible = false: a question that must be answered (no Escape, no
// backdrop click, no close button).
export default function Modal({ open, onClose, title, children, dismissible = true }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        // Browsers may close a dialog on Escape even when "cancel" is prevented
        // (Chrome does if the page hasn't been clicked yet): reopen it.
        if (!dismissible && open) {
          ref.current?.showModal();
          return;
        }
        onClose();
      }}
      // Escape fires "cancel" before closing; preventing it keeps the dialog open.
      onCancel={(e) => {
        if (!dismissible) e.preventDefault();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (dismissible && e.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-stone-900 shadow-xl backdrop:bg-stone-950/40 open:animate-[dialog-in_160ms_ease-out] dark:bg-stone-900 dark:text-stone-100"
    >
      {open && (
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{title}</h2>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X size={18} />
              </button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
