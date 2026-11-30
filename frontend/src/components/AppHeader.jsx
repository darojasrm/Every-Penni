import { useContext, useEffect, useRef, useState } from "react";
import {
  Download,
  FileText,
  Landmark,
  LogOut,
  Moon,
  Plus,
  Scale,
  SlidersHorizontal,
  Sun,
  Trash2,
} from "lucide-react";
import { usageLabel } from "../utils/usage";
import Logo from "./ui/Logo";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

// showBusiness = false (personal mode) hides the tax tools.
export default function AppHeader({
  onAddExpense,
  onAddIncome,
  onOpenTaxProfile,
  onOpenT2125,
  onOpenUsage,
  onDownloadData,
  onDeleteAccount,
  usageMode,
  showBusiness = true,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddIncome}
            className="hidden items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 sm:inline-flex dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add income
          </button>
          <button
            type="button"
            onClick={onAddExpense}
            className="hidden items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-700 sm:inline-flex"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add expense
          </button>
          <AccountMenu
            onOpenTaxProfile={onOpenTaxProfile}
            onOpenT2125={onOpenT2125}
            onOpenUsage={onOpenUsage}
            onDownloadData={onDownloadData}
            onDeleteAccount={onDeleteAccount}
            usageMode={usageMode}
            showBusiness={showBusiness}
          />
        </div>
      </div>
    </header>
  );
}

function AccountMenu({
  onOpenTaxProfile,
  onOpenT2125,
  onOpenUsage,
  onDownloadData,
  onDeleteAccount,
  usageMode,
  showBusiness,
}) {
  const { userEmail, logout } = useContext(AuthContext);
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initials = (userEmail || "?").slice(0, 2).toUpperCase();
  const itemClass =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-100 dark:hover:bg-stone-800";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
      >
        {initials}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg dark:border-stone-800 dark:bg-stone-900"
        >
          {userEmail && (
            <p className="truncate px-3 pt-1.5 pb-2 text-xs text-stone-500 dark:text-stone-400">
              {userEmail}
            </p>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenUsage();
            }}
            className={itemClass}
          >
            <SlidersHorizontal size={16} />
            <span className="flex-1">Using as</span>
            <span className="text-xs text-stone-400">{usageLabel(usageMode)}</span>
          </button>
          {showBusiness && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenTaxProfile();
                }}
                className={itemClass}
              >
                <Landmark size={16} />
                Tax profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenT2125();
                }}
                className={itemClass}
              >
                <FileText size={16} />
                T2125 summary
              </button>
            </>
          )}
          <div className="my-1 border-t border-stone-100 dark:border-stone-800" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDownloadData();
            }}
            className={itemClass}
          >
            <Download size={16} />
            Download my data
          </button>
          <a href="#privacy" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <Scale size={16} />
            Privacy and terms
          </a>
          <button type="button" role="menuitem" onClick={toggleDarkMode} className={itemClass}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            {darkMode ? "Light mode" : "Dark mode"}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => logout()}
            className={`${itemClass} text-stone-700 dark:text-stone-200`}
          >
            <LogOut size={16} />
            Log out
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDeleteAccount();
            }}
            className={`${itemClass} text-red-600 dark:text-red-400`}
          >
            <Trash2 size={16} />
            Delete account
          </button>
        </div>
      )}
    </div>
  );
}
