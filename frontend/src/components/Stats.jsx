import { calculateStats } from "../utils/calcStats";
import { formatCurrency } from "../utils/format";

export default function Stats({ expenses }) {
  const { total, count, average } = calculateStats(expenses);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {/* Total */}
      <div className="bg-white dark:bg-gray-800 p-4 md:p-5 rounded-xl shadow transition-colors">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Total Spent</p>

        <h2 className="text-2xl font-bold text-emerald-500">
          {formatCurrency(total)}
        </h2>
      </div>

      {/* Count */}
      <div className="bg-white dark:bg-gray-800 p-4 md:p-5 rounded-xl shadow transition-colors">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Transactions</p>

        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          {count}
        </h2>
      </div>

      {/* Average */}
      <div className="bg-white dark:bg-gray-800 p-4 md:p-5 rounded-xl shadow transition-colors">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Average</p>

        <h2 className="text-2xl font-bold text-emerald-500">
          {formatCurrency(average)}
        </h2>
      </div>
    </div>
  );
}
