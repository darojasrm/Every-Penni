import { useCallback, useContext, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import {
  createExpense,
  deleteExpense,
  getBudget,
  getCategories,
  getExpenses,
  updateExpense,
} from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AppHeader from "../components/AppHeader";
import MonthSummary from "../components/MonthSummary";
import BudgetRing from "../components/BudgetRing";
import CategoryBreakdown from "../components/CategoryBreakdown";
import FilterBar from "../components/FilterBar";
import ExpenseList, { EmptyState } from "../components/ExpenseList";
import ExpenseFormModal from "../components/ExpenseFormModal";
import { exportExpensesToCsv } from "../utils/exportCsv";
import { DATE_FILTERS, getRangeForFilter, toLocalDateString } from "../utils/dates";

const sum = (list) => list.reduce((s, e) => s + Number(e.amount), 0);

// Current month so far, and the same days of the previous month.
const monthRanges = (now = new Date()) => {
  const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  return {
    current: {
      start_date: toLocalDateString(new Date(now.getFullYear(), now.getMonth(), 1)),
      end_date: toLocalDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
    },
    previous: {
      start_date: toLocalDateString(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      end_date: toLocalDateString(
        new Date(now.getFullYear(), now.getMonth() - 1, Math.min(now.getDate(), prevMonthLastDay)),
      ),
    },
  };
};

export default function Dashboard() {
  const { token } = useContext(AuthContext);
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [dateFilter, setDateFilter] = useState("month");
  const [customRange, setCustomRange] = useState({ start: "", end: "" });

  // Bumped after any save or delete so the effects below reload the data.
  const [reloadCount, setReloadCount] = useState(0);
  const refreshAll = useCallback(() => setReloadCount((n) => n + 1), []);

  // The list remembers which filters it was loaded for; while they differ
  // from the current ones, it's loading.
  const filtersKey = `${categoryId}|${dateFilter}|${customRange.start}|${customRange.end}`;
  const [list, setList] = useState({ key: null, items: [] });
  const expenses = list.items;
  const listLoading = list.key !== filtersKey;

  const [month, setMonth] = useState({ loaded: false, items: [], previousTotal: null });
  const monthExpenses = month.items;

  const [budget, setBudget] = useState(null);
  const [budgetLoading, setBudgetLoading] = useState(true);

  // { expense: null } = add, { expense: {...} } = edit, null = closed
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    getExpenses(token, {
      category_id: categoryId || undefined,
      ...getRangeForFilter(dateFilter, customRange),
    }).then((data) => {
      // Ignore answers to older requests if the filters changed meanwhile.
      if (stale) return;
      if (data?.error) showToast(data.error, { tone: "error" });
      setList({ key: filtersKey, items: Array.isArray(data) ? data : [] });
    });
    return () => {
      stale = true;
    };
  }, [token, categoryId, dateFilter, customRange, filtersKey, reloadCount, showToast]);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    const { current, previous } = monthRanges();
    Promise.all([getExpenses(token, current), getExpenses(token, previous)]).then(
      ([thisMonth, lastMonth]) => {
        if (stale) return;
        setMonth({
          loaded: true,
          items: Array.isArray(thisMonth) ? thisMonth : [],
          previousTotal: Array.isArray(lastMonth) ? sum(lastMonth) : null,
        });
      },
    );
    return () => {
      stale = true;
    };
  }, [token, reloadCount]);

  useEffect(() => {
    if (!token) return;
    getCategories(token).then((data) => setCategories(Array.isArray(data) ? data : []));
    getBudget(token).then((data) => {
      setBudget(data?.error ? null : data);
      setBudgetLoading(false);
    });
  }, [token]);

  const handleSubmit = async (values) => {
    const editing = form?.expense;
    const data = editing
      ? await updateExpense(editing.id, values, token)
      : await createExpense(values, token);

    if (!data?.id) return { error: data?.error || "Couldn't save the expense. Try again." };

    setForm(null);
    showToast(editing ? "Changes saved" : "Expense added");
    refreshAll();
    return {};
  };

  const handleDelete = async () => {
    const expense = form?.expense;
    if (!expense) return;

    const data = await deleteExpense(expense.id, token);
    if (data?.error) {
      showToast(data.error, { tone: "error" });
      return;
    }

    setForm(null);
    refreshAll();
    showToast("Expense deleted", {
      action: {
        label: "Undo",
        onClick: async () => {
          // Re-create it with the same details (it gets a new id).
          const restored = await createExpense(
            {
              amount: Number(expense.amount),
              description: expense.description || "",
              expense_date: expense.expense_date,
              category_id: expense.category_id || null,
            },
            token,
          );
          if (restored?.id) {
            showToast("Expense restored");
            refreshAll();
          } else {
            showToast(restored?.error || "Couldn't restore the expense.", { tone: "error" });
          }
        },
      },
    });
  };

  const periodLabel = DATE_FILTERS.find((f) => f.value === dateFilter)?.label || "";
  const openAdd = () => setForm({ expense: null });

  const emptyState =
    dateFilter === "all" && !categoryId ? (
      <EmptyState
        title="Log your first expense"
        body="Every penni counts. Add what you spent today to get started."
        action={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add expense
          </button>
        }
      />
    ) : (
      <EmptyState
        title="No expenses here"
        body={`Nothing matches ${periodLabel.toLowerCase()}${categoryId ? " in this category" : ""}.`}
        action={
          <button
            type="button"
            onClick={() => {
              setDateFilter("all");
              setCategoryId("");
            }}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"
          >
            Show all expenses
          </button>
        }
      />
    );

  return (
    <div className="min-h-screen">
      <AppHeader onAddExpense={openAdd} />

      <main className="mx-auto max-w-5xl space-y-4 px-4 pt-5 pb-28 sm:pb-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <MonthSummary
            expenses={monthExpenses}
            previousTotal={month.previousTotal}
            loading={!month.loaded}
          />
          <BudgetRing
            budget={budget}
            spent={sum(monthExpenses)}
            token={token}
            onBudgetUpdated={setBudget}
            loading={budgetLoading || !month.loaded}
          />
        </div>

        <CategoryBreakdown expenses={expenses} periodLabel={periodLabel} loading={listLoading} />

        <div className="pt-3">
          <FilterBar
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            customRange={customRange}
            onCustomRangeChange={setCustomRange}
            categories={categories}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            onExport={() => exportExpensesToCsv(expenses)}
            canExport={expenses.length > 0}
          />
        </div>

        <ExpenseList
          expenses={expenses}
          loading={listLoading}
          onSelect={(expense) => setForm({ expense })}
          emptyState={emptyState}
        />
      </main>

      {/* Phones: round add button in the corner, within thumb reach. */}
      <button
        type="button"
        onClick={openAdd}
        aria-label="Add expense"
        className="fixed right-5 bottom-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-900/25 hover:bg-brand-700 sm:hidden"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      <ExpenseFormModal
        key={form ? form.expense?.id || "new" : "closed"}
        open={Boolean(form)}
        expense={form?.expense || null}
        categories={categories}
        onClose={() => setForm(null)}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
      />
    </div>
  );
}
