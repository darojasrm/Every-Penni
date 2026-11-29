import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "../utils/format";

const groupByDate = (expenses) => {
  const map = {};

  expenses.forEach((exp) => {
    const date = exp.expense_date;

    if (!map[date]) {
      map[date] = 0;
    }

    map[date] += Number(exp.amount);
  });

  return Object.keys(map)
    .sort()
    .map((date) => ({
    date,
    total: map[date],
  }));
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-3 rounded-lg shadow">
        <p className="font-semibold text-gray-800 dark:text-white">{label}</p>
        <p className="text-emerald-500 font-medium">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }

  return null;
};

export default function ExpensesChart({ expenses }) {
  const data = groupByDate(Array.isArray(expenses) ? expenses : []);

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow mb-6 transition-colors">
      <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
        Spending Over Time
      </h3>

      <div className="w-full h-[260px] sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: "currentColor" }}
              className="text-gray-500 dark:text-gray-300"
            />
            <YAxis
              tick={{ fontSize: 12, fill: "currentColor" }}
              className="text-gray-500 dark:text-gray-300"
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#10b981"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
