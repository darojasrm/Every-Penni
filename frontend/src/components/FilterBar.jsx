import { Download } from "lucide-react";
import { DATE_FILTERS } from "../utils/dates";

const fieldClass =
  "rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

export default function FilterBar({
  dateFilter,
  onDateFilterChange,
  customRange,
  onCustomRangeChange,
  categories,
  categoryId,
  onCategoryChange,
  onExport,
  canExport,
  showCategory = true,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Date range">
          {DATE_FILTERS.map((f) => {
            const active = dateFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => onDateFilterChange(f.value)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  active
                    ? "border-brand-300 bg-brand-50 font-medium text-brand-800 dark:border-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {showCategory && (
            <>
              <label htmlFor="category-filter" className="sr-only">
                Category
              </label>
              <select
                id="category-filter"
                value={categoryId}
                onChange={(e) => onCategoryChange(e.target.value)}
                className={fieldClass}
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </>
          )}
          <button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            title="Export CSV"
            aria-label="Export CSV"
            className="rounded-lg border border-stone-300 p-2 text-stone-600 hover:bg-stone-100 disabled:opacity-40 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      {dateFilter === "custom" && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600 dark:text-stone-400">
          <label htmlFor="from" className="sr-only">
            From
          </label>
          <input
            id="from"
            type="date"
            value={customRange.start}
            onChange={(e) => onCustomRangeChange({ ...customRange, start: e.target.value })}
            className={fieldClass}
          />
          <span>to</span>
          <label htmlFor="to" className="sr-only">
            To
          </label>
          <input
            id="to"
            type="date"
            value={customRange.end}
            onChange={(e) => onCustomRangeChange({ ...customRange, end: e.target.value })}
            className={fieldClass}
          />
        </div>
      )}
    </div>
  );
}
