import { useEffect, useState, useContext, useCallback } from "react";
import { getExpenses, getCategories, getBudget } from "../api/api";
import { AuthContext } from "../context/AuthContext";
import AddExpense from "../components/AddExpense";
import ExpenseItem from "../components/ExpenseItem";
import Stats from "../components/Stats";
import ExpensesChart from "../components/ExpensesChart";
import CategoryPieChart from "../components/CategoryPieChart";
import ExpenseFilters from "../components/ExpenseFilters";
import DateFilters from "../components/DateFilters";
import BudgetCard from "../components/BudgetCard";
import LoadingCard from "../components/LoadingCard";
import { exportExpensesToCsv } from "../utils/exportCsv";
import { ThemeContext } from "../context/ThemeContext";
import { toLocalDateString } from "../utils/dates";

export default function Dashboard() {
  const { token, logout } = useContext(AuthContext);
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const [budget, setBudget] = useState(null);
  const [monthlyExpenses, setMonthlyExpenses] = useState([]);

  const [loading, setLoading] = useState(false);

  const getDateRange = useCallback(() => {
    const today = new Date();
    const formatDate = toLocalDateString;

    if (selectedDateFilter === "today") {
      const date = formatDate(today);
      return { start_date: date, end_date: date };
    }

    if (selectedDateFilter === "week") {
      const start = new Date(today);
      const day = start.getDay();
      const diff = day === 0 ? 6 : day - 1;
      start.setDate(today.getDate() - diff);

      return {
        start_date: formatDate(start),
        end_date: formatDate(today),
      };
    }

    if (selectedDateFilter === "month") {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);

      return {
        start_date: formatDate(start),
        end_date: formatDate(today),
      };
    }

    if (selectedDateFilter === "last30") {
      const start = new Date(today);
      start.setDate(today.getDate() - 30);

      return {
        start_date: formatDate(start),
        end_date: formatDate(today),
      };
    }

    if (selectedDateFilter === "custom") {
      return {
        start_date: customStartDate || undefined,
        end_date: customEndDate || undefined,
      };
    }

    return {};
  }, [selectedDateFilter, customStartDate, customEndDate]);

  const getCurrentMonthRange = useCallback(() => {
    const today = new Date();
    const formatDate = toLocalDateString;

    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    return {
      start_date: formatDate(start),
      end_date: formatDate(end),
    };
  }, []);

  const refreshExpenses = useCallback(
    async (categoryOverride = selectedCategory) => {
      if (!token) return;

      try {
        setLoading(true);

        const dateRange = getDateRange();

        const data = await getExpenses(token, {
          category_id: categoryOverride || undefined,
          ...dateRange,
        });

        setExpenses(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading expenses:", err);
        setExpenses([]);
      } finally {
        setLoading(false);
      }
    },
    [token, selectedCategory, getDateRange],
  );

  const refreshMonthlyExpenses = useCallback(async () => {
    if (!token) return;

    try {
      const monthRange = getCurrentMonthRange();

      const data = await getExpenses(token, monthRange);

      setMonthlyExpenses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading monthly expenses:", err);
      setMonthlyExpenses([]);
    }
  }, [token, getCurrentMonthRange]);

  useEffect(() => {
    const loadCategories = async () => {
      if (!token) return;
      try {
        const data = await getCategories(token);
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading categories:", err);
      }
    };

    loadCategories();
  }, [token]);

  useEffect(() => {
    if (token) {
      refreshExpenses();
    }
  }, [token, refreshExpenses]);

  useEffect(() => {
    if (token) {
      refreshMonthlyExpenses();
    }
  }, [token, refreshMonthlyExpenses]);

  useEffect(() => {
    const loadBudget = async () => {
      if (!token) return;

      try {
        const data = await getBudget(token);
        setBudget(data?.error ? null : data);
      } catch (err) {
        console.error("Error loading budget:", err);
      }
    };

    loadBudget();
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <header className="bg-white dark:bg-gray-800 shadow-sm px-4 py-4 md:px-6 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow shrink-0">
            EP
          </div>

          <div>
            <h1 className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">
              Every Penni
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-300">
              Every penni counts.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            onClick={toggleDarkMode}
            className="w-full sm:w-auto bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button
            onClick={logout}
            className="w-full sm:w-auto bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-5 md:p-6">
        <Stats expenses={expenses} />

        <BudgetCard
          budget={budget}
          expenses={monthlyExpenses}
          token={token}
          onBudgetUpdated={setBudget}
        />

        <ExpensesChart expenses={expenses} />

        <CategoryPieChart expenses={expenses} />

        <DateFilters
          selectedDateFilter={selectedDateFilter}
          setSelectedDateFilter={setSelectedDateFilter}
          customStartDate={customStartDate}
          setCustomStartDate={setCustomStartDate}
          customEndDate={customEndDate}
          setCustomEndDate={setCustomEndDate}
        />

        <ExpenseFilters
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 mb-6 transition-colors">
          <AddExpense
            onExpenseAdded={() => {
              setSelectedCategory("");
              setSelectedDateFilter("all");
              refreshExpenses("");
              refreshMonthlyExpenses();
            }}
          />
        </div>

        <div className="flex justify-end mb-4">
          <button
            onClick={() => exportExpensesToCsv(expenses)}
            className="bg-gray-800 dark:bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-900 dark:hover:bg-gray-600 transition"
          >
            Export CSV
          </button>
        </div>

        <div className="space-y-4">
          {loading ? (
            <LoadingCard text="Loading expenses..." />
          ) : expenses.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow text-center text-gray-500 dark:text-gray-300 py-10 px-4 transition-colors">
              <p className="text-lg font-medium">No expenses yet</p>
              <p className="text-sm mt-1">
                Start by adding your first expense 👇
              </p>
            </div>
          ) : (
            expenses.map((exp) => (
              <ExpenseItem
                key={exp.id}
                expense={exp}
                categories={categories}
                onRefresh={() => {
                  refreshExpenses();
                  refreshMonthlyExpenses();
                }}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
