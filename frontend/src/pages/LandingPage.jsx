import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function LandingPage({ onGetStarted }) {
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <header className="max-w-6xl mx-auto px-4 py-6 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow">
            EP
          </div>

          <h1 className="text-xl font-bold text-gray-800 dark:text-white">
            Every Penni
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="w-full sm:w-auto bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-16">
        <section className="text-center max-w-3xl mx-auto">
          <p className="text-emerald-600 dark:text-emerald-400 font-semibold mb-3">
            Simple expense tracking
          </p>

          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
            Every penni counts.
          </h2>

          <p className="text-gray-600 dark:text-gray-300 text-lg mt-6">
            Track expenses, organize spending by category, and understand where
            your money goes with clean visual insights.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-600 transition"
            >
              Start Tracking
            </button>

            <a
              href="https://github.com/darojasrm/Every-Penni"
              target="_blank"
              rel="noreferrer"
              className="border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-6 py-3 rounded-lg font-medium hover:bg-white dark:hover:bg-gray-800 transition"
            >
              View GitHub
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
          <FeatureCard
            title="Track Expenses"
            description="Add, edit, delete, and organize expenses in a simple dashboard."
          />

          <FeatureCard
            title="Visual Insights"
            description="Use charts and stats to understand spending habits over time."
          />

          <FeatureCard
            title="Smart Categories"
            description="Filter expenses by category and see spending breakdowns clearly."
          />
        </section>

        <section className="mt-20 bg-white dark:bg-gray-800 rounded-2xl shadow p-6 md:p-10 transition-colors">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                Built for everyday spending clarity.
              </h3>

              <p className="text-gray-600 dark:text-gray-300 mt-4">
                Every Penni gives users a clean way to log expenses, review
                spending patterns, and stay more intentional with money.
              </p>

              <ul className="mt-6 space-y-3 text-gray-700 dark:text-gray-300">
                <li>✅ Secure authentication</li>
                <li>✅ Category filters</li>
                <li>✅ Charts and analytics</li>
                <li>✅ Mobile-friendly design</li>
              </ul>
            </div>

            <div className="bg-gray-100 dark:bg-gray-900 rounded-xl p-5 transition-colors">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-4 transition-colors">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Spent
                </p>

                <p className="text-3xl font-bold text-emerald-500">$842.35</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <MiniCard label="Transactions" value="27" />
                <MiniCard label="Average" value="$31.20" />
              </div>

              <div className="mt-4 bg-white dark:bg-gray-800 rounded-xl shadow p-4 transition-colors">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
                  Spending by Category
                </p>

                <div className="space-y-2">
                  <Bar label="Food" width="75%" />
                  <Bar label="Transport" width="45%" />
                  <Bar label="Bills" width="60%" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="text-center text-gray-500 dark:text-gray-400 text-sm py-8">
        © {new Date().getFullYear()} Every Penni. Built by Daniel Rojas Barco.
      </footer>
    </div>
  );
}

function FeatureCard({ title, description }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6 transition-colors">
      <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold mb-4">
        ✓
      </div>

      <h3 className="text-lg font-bold text-gray-800 dark:text-white">
        {title}
      </h3>

      <p className="text-gray-600 dark:text-gray-300 mt-2">{description}</p>
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 transition-colors">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>

      <p className="text-xl font-bold text-gray-800 dark:text-white">{value}</p>
    </div>
  );
}

function Bar({ label, width }) {
  return (
    <div>
      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-1">
        <span>{label}</span>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div className="bg-emerald-500 h-2 rounded-full" style={{ width }} />
      </div>
    </div>
  );
}
