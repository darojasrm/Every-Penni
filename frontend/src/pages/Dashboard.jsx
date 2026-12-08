import { useCallback, useContext, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import {
  createExpense,
  createIncome,
  deleteExpense,
  deleteIncome,
  getBudget,
  getCategories,
  getExpenses,
  getIncomes,
  updateExpense,
  updateIncome,
  deleteAccount,
  exportMyData,
  getProfile,
  getTaxSummary,
  saveProfile,
} from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AppHeader from "../components/AppHeader";
import DemoBanner from "../components/DemoBanner";
import MonthMoney from "../components/MonthMoney";
import MonthSummary from "../components/MonthSummary";
import BudgetRing from "../components/BudgetRing";
import CategoryBreakdown from "../components/CategoryBreakdown";
import FilterBar from "../components/FilterBar";
import ExpenseList, { EmptyState } from "../components/ExpenseList";
import IncomeList from "../components/IncomeList";
import ExpenseFormModal from "../components/ExpenseFormModal";
import IncomeFormModal from "../components/IncomeFormModal";
import TaxProfileModal from "../components/TaxProfileModal";
import GstHstCard from "../components/GstHstCard";
import T2125Page from "./T2125Page";
import { chargedTax } from "../utils/tax";
import { usageFeatures } from "../utils/usage";
import UsageModeModal from "../components/UsageModeModal";
import { downloadMyData, exportExpensesToCsv, exportIncomesToCsv } from "../utils/exportCsv";
import DeleteAccountModal from "../components/DeleteAccountModal";
import { businessAmount } from "../utils/business";
import { DATE_FILTERS, getRangeForFilter, toLocalDateString } from "../utils/dates";

const sum = (list) => list.reduce((s, e) => s + Number(e.amount), 0);

// Current month, and the same days of the previous month.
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

// Everything that differs between the two lists: how to load, save, delete,
// re-create (Undo) and export.
const KINDS = {
  expense: {
    label: "Expense",
    load: getExpenses,
    create: createExpense,
    update: updateExpense,
    remove: deleteExpense,
    exportCsv: exportExpensesToCsv,
    restoreBody: (e) => ({
      amount: Number(e.amount),
      description: e.description || "",
      expense_date: e.expense_date,
      category_id: e.category_id || null,
      business_use_pct: e.business_use_pct ?? 100,
      gst_hst_paid: e.gst_hst_paid == null ? null : Number(e.gst_hst_paid),
    }),
  },
  income: {
    label: "Income",
    load: getIncomes,
    create: createIncome,
    update: updateIncome,
    remove: deleteIncome,
    exportCsv: exportIncomesToCsv,
    restoreBody: (i) => ({
      amount: Number(i.amount),
      gst_hst_collected: i.gst_hst_collected == null ? null : Number(i.gst_hst_collected),
      client: i.client || "",
      description: i.description || "",
      income_date: i.income_date,
      is_business: i.is_business !== false,
    }),
  },
};

export default function Dashboard() {
  const { token, logout } = useContext(AuthContext);
  const { showToast } = useToast();

  // { province, gst_hst_registered, usage_mode } once loaded; null while loading or if it failed.
  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [usageOpen, setUsageOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const features = usageFeatures(profile?.usage_mode);

  // Which list is shown.
  const [view, setView] = useState("expense"); // "expense" | "income"
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [dateFilter, setDateFilter] = useState("month");
  const [customRange, setCustomRange] = useState({ start: "", end: "" });

  // Bumped after any save or delete so the effects below reload the data.
  const [reloadCount, setReloadCount] = useState(0);
  const refreshAll = useCallback(() => setReloadCount((n) => n + 1), []);

  // The list remembers which view and filters it was loaded for; while they
  // differ from the current ones, it's loading.
  const listCategory = view === "expense" ? categoryId : "";
  const filtersKey = `${view}|${listCategory}|${dateFilter}|${customRange.start}|${customRange.end}`;
  const [list, setList] = useState({ key: null, items: [] });
  const items = list.items;
  const listLoading = list.key !== filtersKey;

  // Personal mode only shows everyday categories (no T2125 ones).
  const visibleCategories = features.business
    ? categories
    : categories.filter((c) => c.t2125_line == null);

  const [month, setMonth] = useState({
    loaded: false,
    expenses: [],
    previousTotal: null,
    incomes: [],
  });

  const [budget, setBudget] = useState(null);
  const [budgetLoading, setBudgetLoading] = useState(true);

  const [selectedPage, setPage] = useState("dashboard"); // "dashboard" | "t2125"
  const page = features.business ? selectedPage : "dashboard";

  // GST/HST threshold and balance; reloads with everything else.
  const [taxSummary, setTaxSummary] = useState({ loaded: false, data: null });

  // { kind: "expense" | "income", item: null (add) or {...} (edit) }, or null = closed
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    KINDS[view]
      .load(token, {
        category_id: listCategory || undefined,
        ...getRangeForFilter(dateFilter, customRange),
      })
      .then((data) => {
        // Ignore answers to older requests if the filters changed meanwhile.
        if (stale) return;
        if (data?.error) showToast(data.error, { tone: "error" });
        setList({ key: filtersKey, items: Array.isArray(data) ? data : [] });
      });
    return () => {
      stale = true;
    };
  }, [token, view, listCategory, dateFilter, customRange, filtersKey, reloadCount, showToast]);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    const { current, previous } = monthRanges();
    Promise.all([
      getExpenses(token, current),
      getExpenses(token, previous),
      getIncomes(token, current),
    ]).then(([thisMonth, lastMonth, income]) => {
      if (stale) return;
      setMonth({
        loaded: true,
        expenses: Array.isArray(thisMonth) ? thisMonth : [],
        previousTotal: Array.isArray(lastMonth) ? sum(lastMonth) : null,
        incomes: Array.isArray(income) ? income : [],
      });
    });
    return () => {
      stale = true;
    };
  }, [token, reloadCount]);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    getTaxSummary(token, toLocalDateString()).then((data) => {
      if (!stale) setTaxSummary({ loaded: true, data: data?.error ? null : data });
    });
    return () => {
      stale = true;
    };
  }, [token, reloadCount]);

  useEffect(() => {
    if (!token) return;
    getCategories(token).then((data) => setCategories(Array.isArray(data) ? data : []));
    getProfile(token).then((data) => setProfile(data?.error ? null : data));
    getBudget(token).then((data) => {
      setBudget(data?.error ? null : data);
      setBudgetLoading(false);
    });
  }, [token]);

  const handleSubmit = async (values) => {
    const kind = KINDS[form.kind];
    const editing = form.item;
    const data = editing
      ? await kind.update(editing.id, values, token)
      : await kind.create(values, token);

    if (!data?.id) return { error: data?.error || "Couldn't save. Try again." };

    setForm(null);
    showToast(editing ? "Changes saved" : `${kind.label} added`);
    refreshAll();
    return {};
  };

  const handleDelete = async () => {
    const { kind: kindName, item } = form ?? {};
    if (!item) return;
    const kind = KINDS[kindName];

    const data = await kind.remove(item.id, token);
    if (data?.error) {
      showToast(data.error, { tone: "error" });
      return;
    }

    setForm(null);
    refreshAll();
    showToast(`${kind.label} deleted`, {
      action: {
        label: "Undo",
        onClick: async () => {
          // Re-create it with the same details (it gets a new id).
          const restored = await kind.create(kind.restoreBody(item), token);
          if (restored?.id) {
            showToast(`${kind.label} restored`);
            refreshAll();
          } else {
            showToast(restored?.error || "Couldn't restore it.", { tone: "error" });
          }
        },
      },
    });
  };

  const handleDownloadData = async () => {
    const data = await exportMyData(token);
    if (data?.error) {
      showToast(data.error, { tone: "error" });
      return;
    }
    downloadMyData(data);
    showToast("Your data was downloaded");
  };

  const handleDeleteAccount = async (password) => {
    const data = await deleteAccount(password, token);
    if (data?.error) return { error: data.error };
    setDeleteOpen(false);
    logout();
    // The toast lives above the dashboard, so it stays visible after logging out.
    showToast("Your account and all its data were deleted.");
    return {};
  };

  const periodLabel = DATE_FILTERS.find((f) => f.value === dateFilter)?.label || "";
  const openAdd = (kind) => setForm({ kind, item: null });

  const isFiltered = dateFilter !== "all" || Boolean(listCategory);
  const addButton = (kind, label) => (
    <button
      type="button"
      onClick={() => openAdd(kind)}
      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
    >
      <Plus size={16} strokeWidth={2.5} />
      {label}
    </button>
  );

  const emptyState = isFiltered ? (
    <EmptyState
      title={view === "income" ? "No income here" : "No expenses here"}
      body={`Nothing matches ${periodLabel.toLowerCase()}${listCategory ? " in this category" : ""}.`}
      action={
        <button
          type="button"
          onClick={() => {
            setDateFilter("all");
            setCategoryId("");
          }}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"
        >
          Show all {view === "income" ? "income" : "expenses"}
        </button>
      }
    />
  ) : view === "income" ? (
    <EmptyState
      title={features.business ? "Log your first payment" : "Log your income"}
      body={
        features.business
          ? "Record what clients pay you to see what you actually earn each month."
          : "Add your pay or any other income to see how much you save each month."
      }
      action={addButton("income", "Add income")}
    />
  ) : (
    <EmptyState
      title="Log your first expense"
      body="Every loonie counts. Add what you spent today to get started."
      action={addButton("expense", "Add expense")}
    />
  );

  return (
    <div className="min-h-screen">
      <AppHeader
        onAddExpense={() => openAdd("expense")}
        onAddIncome={() => openAdd("income")}
        onOpenTaxProfile={() => setProfileOpen(true)}
        onOpenT2125={() => setPage("t2125")}
        onOpenUsage={() => setUsageOpen(true)}
        onDownloadData={handleDownloadData}
        onDeleteAccount={() => setDeleteOpen(true)}
        usageMode={profile?.usage_mode}
        showBusiness={features.business}
      />

      <DemoBanner />

      {page === "t2125" ? (
        <T2125Page key={reloadCount} onBack={() => setPage("dashboard")} />
      ) : (

      <main className="mx-auto max-w-5xl space-y-4 px-4 pt-5 pb-28 sm:pb-12">
        {features.business && profile && profile.usage_mode && !profile.province && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3.5 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-100">
            <p>
              <span className="font-medium">Set your province</span> so Loonly can track
              GST/HST the way it works where you live.
            </p>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="rounded-lg bg-brand-600 px-3.5 py-2 font-medium text-white hover:bg-brand-700"
            >
              Set up tax profile
            </button>
          </div>
        )}

        {features.business ? (
          <>
            <MonthMoney
              income={sum(month.incomes.filter((i) => i.is_business !== false))}
              expenses={month.expenses.reduce((s, e) => s + businessAmount(e), 0)}
              loading={!month.loaded}
              onAddIncome={() => openAdd("income")}
            />

            <GstHstCard
              profile={profile}
              summary={taxSummary.data}
              loading={!taxSummary.loaded}
              onOpenTaxProfile={() => setProfileOpen(true)}
            />
          </>
        ) : (
          <MonthMoney
            variant="personal"
            income={sum(month.incomes)}
            expenses={sum(month.expenses)}
            loading={!month.loaded}
            onAddIncome={() => openAdd("income")}
          />
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <MonthSummary
            expenses={month.expenses}
            previousTotal={month.previousTotal}
            loading={!month.loaded}
          />
          <BudgetRing
            budget={budget}
            spent={sum(month.expenses)}
            token={token}
            onBudgetUpdated={setBudget}
            loading={budgetLoading || !month.loaded}
          />
        </div>

        {view === "expense" && (
          <CategoryBreakdown expenses={items} periodLabel={periodLabel} loading={listLoading} />
        )}

        <div className="space-y-3 pt-3">
          <ViewTabs view={view} onChange={setView} />
          <FilterBar
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            customRange={customRange}
            onCustomRangeChange={setCustomRange}
            categories={visibleCategories}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            showCategory={view === "expense"}
            onExport={() => KINDS[view].exportCsv(items)}
            canExport={!listLoading && items.length > 0}
          />
        </div>

        {view === "expense" ? (
          <ExpenseList
            expenses={items}
            loading={listLoading}
            onSelect={(item) => setForm({ kind: "expense", item })}
            emptyState={emptyState}
          />
        ) : (
          <IncomeList
            incomes={items}
            loading={listLoading}
            onSelect={(item) => setForm({ kind: "income", item })}
            emptyState={emptyState}
            showKind={features.incomeKind === "choose"}
          />
        )}
      </main>
      )}

      {/* Phones: round add button in the corner; adds to the list being shown. */}
      <button
        type="button"
        onClick={() => openAdd(view)}
        aria-label={view === "income" ? "Add income" : "Add expense"}
        className={`fixed right-5 bottom-5 z-30 h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-900/25 hover:bg-brand-700 sm:hidden ${
          page === "dashboard" ? "flex" : "hidden"
        }`}
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      <ExpenseFormModal
        key={`expense-${form?.kind === "expense" ? form.item?.id || "new" : "closed"}`}
        open={form?.kind === "expense"}
        expense={form?.kind === "expense" ? form.item : null}
        categories={
          // Keep the edited expense's own category in the list even if it's hidden in this mode.
          features.business
            ? categories
            : categories.filter(
                (c) => c.t2125_line == null || c.id === form?.item?.category_id,
              )
        }
        showBusinessFields={features.business}
        defaultBusinessPct={features.defaultBusinessPct}
        onClose={() => setForm(null)}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
      />
      <IncomeFormModal
        key={`income-${form?.kind === "income" ? form.item?.id || "new" : "closed"}`}
        open={form?.kind === "income"}
        income={form?.kind === "income" ? form.item : null}
        chargedTax={features.business ? chargedTax(profile) : null}
        incomeKind={features.incomeKind}
        onClose={() => setForm(null)}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
      />
      <TaxProfileModal
        key={profileOpen ? "profile-open" : "profile-closed"}
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSave={async (values) => {
          const data = await saveProfile(values, token);
          if (data?.error) return { error: data.error };
          setProfile(data);
          setProfileOpen(false);
          showToast("Tax profile saved");
          return {};
        }}
      />
      <UsageModeModal
        key={`usage-${usageOpen}-${profile?.usage_mode || "none"}`}
        open={Boolean(profile) && (!profile.usage_mode || usageOpen)}
        required={Boolean(profile) && !profile.usage_mode}
        current={profile?.usage_mode}
        onClose={() => setUsageOpen(false)}
        onSave={async (usage_mode) => {
          const data = await saveProfile({ usage_mode }, token);
          if (data?.error) return { error: data.error };
          const firstTime = !profile.usage_mode;
          setProfile(data);
          // A business category filter would be invisible in personal mode.
          if (usage_mode === "personal") setCategoryId("");
          setUsageOpen(false);
          if (!firstTime) showToast("Saved. Nothing you've logged was deleted.");
          return {};
        }}
      />
      <DeleteAccountModal
        key={deleteOpen ? "delete-open" : "delete-closed"}
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDelete={handleDeleteAccount}
        onDownload={handleDownloadData}
      />
    </div>
  );
}

function ViewTabs({ view, onChange }) {
  const tabs = [
    { value: "expense", label: "Expenses" },
    { value: "income", label: "Income" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Show"
      className="inline-flex rounded-lg bg-stone-100 p-1 dark:bg-stone-800/70"
    >
      {tabs.map((t) => {
        const active = view === t.value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white"
                : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
