import Card, { Skeleton } from "./ui/Card";
import { formatCurrency } from "../utils/format";
import { getCategoryStyle, UNCATEGORIZED } from "../utils/categories";

const RADIUS = 32;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const MAX_SLICES = 4;

// Donut + legend with names and amounts for the expenses currently shown.
export default function CategoryBreakdown({ expenses, periodLabel, loading }) {
  const groups = {};
  for (const e of expenses) {
    const name = e.category_name || UNCATEGORIZED;
    if (!groups[name]) {
      groups[name] = {
        name,
        total: 0,
        hex: e.category_name ? getCategoryStyle(e.color).hex : "#b4b2a9",
      };
    }
    groups[name].total += Number(e.amount);
  }

  let slices = Object.values(groups).sort((a, b) => b.total - a.total);
  if (slices.length > MAX_SLICES) {
    const rest = slices.slice(MAX_SLICES - 1);
    slices = [
      ...slices.slice(0, MAX_SLICES - 1),
      { name: "Other", total: rest.reduce((s, g) => s + g.total, 0), hex: "#b4b2a9" },
    ];
  }
  const total = slices.reduce((s, g) => s + g.total, 0);

  const lengthOf = (slice) => (total > 0 ? (slice.total / total) * CIRCUMFERENCE : 0);
  const arcs = slices.map((slice, i) => ({
    ...slice,
    length: lengthOf(slice),
    offset: slices.slice(0, i).reduce((s, prev) => s + lengthOf(prev), 0),
  }));

  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-medium text-stone-900 dark:text-stone-100">By category</h2>
        <span className="text-xs text-stone-500 dark:text-stone-400">{periodLabel}</span>
      </div>

      {loading ? (
        <div className="flex items-center gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </div>
      ) : total === 0 ? (
        <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Categories appear here once you log expenses.
        </p>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <svg width="104" height="104" viewBox="0 0 84 84" role="img" className="shrink-0">
            <title>Spending by category</title>
            <circle
              cx="42"
              cy="42"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              className="stroke-stone-100 dark:stroke-stone-800"
            />
            {arcs.map((arc) => (
              <circle
                key={arc.name}
                cx="42"
                cy="42"
                r={RADIUS}
                fill="none"
                stroke={arc.hex}
                strokeWidth="12"
                strokeDasharray={`${arc.length} ${CIRCUMFERENCE}`}
                strokeDashoffset={-arc.offset}
                transform="rotate(-90 42 42)"
              />
            ))}
          </svg>

          <ul className="grid w-full flex-1 grid-cols-1 gap-x-8 gap-y-2.5 text-sm tabular-nums sm:grid-cols-2">
            {slices.map((slice) => (
              <li key={slice.name} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                    style={{ background: slice.hex }}
                  />
                  <span className="truncate text-stone-700 dark:text-stone-300">{slice.name}</span>
                </span>
                <span className="text-stone-900 dark:text-stone-100">
                  {formatCurrency(slice.total)}
                  <span className="ml-1.5 text-xs text-stone-400">
                    {Math.round((slice.total / total) * 100)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
