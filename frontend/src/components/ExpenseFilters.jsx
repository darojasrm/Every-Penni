export default function ExpenseFilters({
  categories,
  selectedCategory,
  setSelectedCategory,
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6 transition-colors">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
        Filters
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All categories</option>

          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
