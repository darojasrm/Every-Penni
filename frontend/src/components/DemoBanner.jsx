import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Shown at the top of the app inside a demo account (see POST /auth/demo).
export default function DemoBanner() {
  const { isDemo, logout } = useContext(AuthContext);
  if (!isDemo) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
        <p>
          <span className="font-semibold">Demo account.</span> The data is invented, so feel free to
          add, edit or delete anything. It's deleted after 24 hours.
        </p>
        <button
          type="button"
          onClick={() => logout()}
          className="rounded-lg px-3 py-1.5 font-medium whitespace-nowrap hover:bg-amber-100 dark:hover:bg-amber-500/20"
        >
          Exit demo
        </button>
      </div>
    </div>
  );
}
