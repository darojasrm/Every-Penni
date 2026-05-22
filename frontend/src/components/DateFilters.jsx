export default function DateFilters({
  selectedDateFilter,
  setSelectedDateFilter,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
}) {
  const filters = [
    { label: "All Time", value: "all" },
    { label: "Today", value: "today" },
    { label: "This Week", value: "week" },
    { label: "This Month", value: "month" },
    { label: "Last 30 Days", value: "last30" },
    { label: "Custom", value: "custom" },
  ];

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Date Filters</h3>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setSelectedDateFilter(filter.value)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
              selectedDateFilter === filter.value
                ? "bg-emerald-500 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {selectedDateFilter === "custom" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <input
            type="date"
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            value={customStartDate}
            onChange={(e) => setCustomStartDate(e.target.value)}
          />

          <input
            type="date"
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            value={customEndDate}
            onChange={(e) => setCustomEndDate(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}
