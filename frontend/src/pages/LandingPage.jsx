import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { Check, Moon, Sun } from "lucide-react";
import Logo from "../components/ui/Logo";

export default function LandingPage({ onGetStarted }) {
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900 transition-colors">
      <header className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between gap-4">
        <h1 className="sr-only">Every Penni</h1>
        <Logo />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-16">
        <section className="text-center max-w-3xl mx-auto">
          <p className="text-brand-600 dark:text-brand-400 font-semibold mb-3">
            Simple expense tracking
          </p>

          <h2 className="text-4xl md:text-6xl font-bold text-stone-900 dark:text-white leading-tight">
            Every penni counts.
          </h2>

          <p className="text-stone-600 dark:text-stone-300 text-lg mt-6">
            Track expenses, organize spending by category, and understand where
            your money goes with clean visual insights.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={onGetStarted}
              className="bg-brand-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-700 transition"
            >
              Start Tracking
            </button>

            <a
              href="https://github.com/darojasrm/Every-Penni"
              target="_blank"
              rel="noreferrer"
              className="border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 px-6 py-3 rounded-lg font-medium hover:bg-white dark:hover:bg-stone-800 transition"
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

        <section className="mt-20 bg-white dark:bg-stone-800 rounded-2xl shadow p-6 md:p-10 transition-colors">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-stone-800 dark:text-white">
                Built for everyday spending clarity.
              </h3>

              <p className="text-stone-600 dark:text-stone-300 mt-4">
                Every Penni gives users a clean way to log expenses, review
                spending patterns, and stay more intentional with money.
              </p>

              <ul className="mt-6 space-y-3 text-stone-700 dark:text-stone-300">
                <li className="flex items-center gap-2"><Check size={18} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />Secure authentication</li>
                <li className="flex items-center gap-2"><Check size={18} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />Category filters</li>
                <li className="flex items-center gap-2"><Check size={18} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />Charts and analytics</li>
                <li className="flex items-center gap-2"><Check size={18} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />Mobile-friendly design</li>
              </ul>
            </div>

            <div className="bg-stone-100 dark:bg-stone-900 rounded-xl p-5 transition-colors">
              <div className="bg-white dark:bg-stone-800 rounded-xl shadow p-4 mb-4 transition-colors">
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  Total Spent
                </p>

                <p className="text-3xl font-bold text-brand-500">$842.35</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <MiniCard label="Transactions" value="27" />
                <MiniCard label="Average" value="$31.20" />
              </div>

              <div className="mt-4 bg-white dark:bg-stone-800 rounded-xl shadow p-4 transition-colors">
                <p className="text-sm font-medium text-stone-700 dark:text-stone-200 mb-3">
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

      <footer className="text-center text-stone-500 dark:text-stone-400 text-sm py-8">
        © {new Date().getFullYear()} Every Penni. Built by Daniel Rojas Barco.
      </footer>
    </div>
  );
}

function FeatureCard({ title, description }) {
  return (
    <div className="bg-white dark:bg-stone-800 rounded-2xl shadow p-6 transition-colors">
      <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold mb-4">
        ✓
      </div>

      <h3 className="text-lg font-bold text-stone-800 dark:text-white">
        {title}
      </h3>

      <p className="text-stone-600 dark:text-stone-300 mt-2">{description}</p>
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div className="bg-white dark:bg-stone-800 rounded-xl shadow p-4 transition-colors">
      <p className="text-sm text-stone-500 dark:text-stone-400">{label}</p>

      <p className="text-xl font-bold text-stone-800 dark:text-white">{value}</p>
    </div>
  );
}

function Bar({ label, width }) {
  return (
    <div>
      <div className="flex justify-between text-sm text-stone-600 dark:text-stone-300 mb-1">
        <span>{label}</span>
      </div>

      <div className="w-full bg-stone-200 dark:bg-stone-700 rounded-full h-2">
        <div className="bg-brand-500 h-2 rounded-full" style={{ width }} />
      </div>
    </div>
  );
}
