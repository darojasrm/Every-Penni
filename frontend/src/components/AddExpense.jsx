import { useEffect, useState, useContext } from "react";
import { createExpense, getCategories } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { toLocalDateString } from "../utils/dates";

export default function AddExpense({ onExpenseAdded }) {
  const { token } = useContext(AuthContext);

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expenseDate, setExpenseDate] = useState(toLocalDateString);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      if (!token) return;
      try {
        const data = await getCategories(token);
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading categories in AddExpense:", err);
        setCategories([]);
      }
    };

    fetchCategories();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newExpense = {
      amount: parseFloat(amount),
      description,
      expense_date: expenseDate,
      category_id: categoryId || null,
    };

    setSaving(true);
    const data = await createExpense(newExpense, token);
    setSaving(false);

    if (data?.id) {
      setAmount("");
      setDescription("");
      setExpenseDate(toLocalDateString());
      setCategoryId("");

      onExpenseAdded();
    } else {
      alert(data?.error || "Error creating expense");
    }
  };

  const inputClasses =
    "w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-100">
        Add Expense
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          className={inputClasses}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <input
          className={inputClasses}
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          className={inputClasses}
          type="date"
          value={expenseDate}
          onChange={(e) => setExpenseDate(e.target.value)}
          required
        />

        <select
          className={inputClasses}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Select category</option>

          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <button
        disabled={saving}
        className="w-full bg-emerald-500 text-white py-3 rounded-lg hover:bg-emerald-600 transition disabled:opacity-60"
      >
        {saving ? "Saving..." : "Add Expense"}
      </button>
    </form>
  );
}
