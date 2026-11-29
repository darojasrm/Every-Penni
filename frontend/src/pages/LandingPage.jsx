import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import {
  ArrowRight,
  Calculator,
  Camera,
  Car,
  ChartPie,
  Check,
  ChevronDown,
  Download,
  FileText,
  Gauge,
  Moon,
  Receipt,
  ShieldCheck,
  Sun,
} from "lucide-react";
import Logo from "../components/ui/Logo";

// Only what the app does today goes under "available now". Everything else is
// labelled as planned, so the page never promises a feature that isn't there.
const AVAILABLE = [
  {
    icon: Receipt,
    title: "Log an expense in seconds",
    body: "Amount, date, category, done. Works the same on your phone and your laptop.",
  },
  {
    icon: ChartPie,
    title: "See your month at a glance",
    body: "What you've spent so far, how it compares with last month, and where it went.",
  },
  {
    icon: Download,
    title: "Hand it to your accountant",
    body: "Export any period to a CSV that opens straight in Excel or Google Sheets.",
  },
];

const PLANNED = [
  {
    icon: Gauge,
    title: "GST/HST tracker",
    body: "A running total against the $30,000 small-supplier threshold, so registering never takes you by surprise.",
  },
  {
    icon: FileText,
    title: "T2125-ready summary",
    body: "Expenses grouped the way the T2125 form asks for them, ready at tax time.",
  },
  {
    icon: Camera,
    title: "Receipt photos",
    body: "Snap the receipt and keep it with the expense, as the CRA expects you to.",
  },
  {
    icon: Car,
    title: "Mileage log",
    body: "Record business trips and keep a log your accountant can work with.",
  },
];

const FAQ = [
  {
    q: "Is it free?",
    a: "Yes. Everything available today is free during early access, and you don't need a card to sign up. A paid Pro plan is planned for the tax features; free accounts won't be charged without notice.",
  },
  {
    q: "Is my data safe?",
    a: "Your password is stored hashed (never in plain text), every connection is encrypted, and only you can see your expenses. You can export everything to CSV whenever you like.",
  },
  {
    q: "Does it replace my accountant?",
    a: "No. Every Penni keeps your records tidy so your accountant (or your tax software) has less to chase. It isn't tax or legal advice.",
  },
  {
    q: "Which currency does it use?",
    a: "Canadian dollars. Every Penni is being built for self-employed people in Canada first.",
  },
];

export default function LandingPage({ onGetStarted, onLogIn }) {
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors dark:bg-stone-900 dark:text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
        <Logo />

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Account">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={onLogIn}
            className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="whitespace-nowrap rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Start free
          </button>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
              For self-employed Canadians
            </p>
            <h1 className="mt-5 text-4xl leading-[1.1] font-bold tracking-tight md:text-[3.4rem]">
              Know where every dollar of your business goes.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-600 dark:text-stone-300">
              Every Penni is a simple expense tracker for freelancers and sole proprietors. Log
              what you spend, see your month clearly, and keep tidy records for tax time. In
              Canadian dollars.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 font-medium text-white hover:bg-brand-700"
              >
                Create your free account
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <a
                href="#coming"
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 px-5 py-3 font-medium text-stone-700 hover:bg-white dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                See what's coming
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-500 dark:text-stone-400">
              {["Free during early access", "No card needed", "Export anytime"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check size={16} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <ProductPreview />
        </section>

        {/* Available now */}
        <section className="border-y border-stone-200 bg-white py-20 dark:border-stone-800 dark:bg-stone-950/40">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle eyebrow="Available now" title="The basics, done properly" />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {AVAILABLE.map((f) => (
                <Feature key={f.title} {...f} />
              ))}
            </div>
          </div>
        </section>

        {/* Planned */}
        <section id="coming" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-20">
          <SectionTitle
            eyebrow="Coming for tax season"
            title="Built around how self-employment works in Canada"
            body="These are next on the roadmap. They aren't in the app yet."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {PLANNED.map((f) => (
              <Feature key={f.title} {...f} planned />
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="border-y border-stone-200 bg-white py-20 dark:border-stone-800 dark:bg-stone-950/40">
          <div className="mx-auto max-w-4xl px-4">
            <SectionTitle eyebrow="Pricing" title="Free to start, in Canadian dollars" />
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <PriceCard
                name="Free"
                price="$0"
                note="Available now"
                items={["Unlimited expenses", "Monthly summary and budget", "Categories and filters", "CSV export"]}
                action={
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="w-full rounded-lg bg-brand-600 px-4 py-2.5 font-medium text-white hover:bg-brand-700"
                  >
                    Start free
                  </button>
                }
              />
              <PriceCard
                name="Pro"
                price="$8.99"
                period="/month"
                note="Planned · not available yet"
                muted
                items={["Everything in Free", "GST/HST tracker", "T2125-ready summary", "Receipt photos and mileage log"]}
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-20">
          <SectionTitle title="Questions" />
          <div className="mt-8 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-800/50">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-stone-400 transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-stone-600 dark:text-stone-300">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final call */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="rounded-3xl bg-brand-700 px-6 py-12 text-center text-white md:py-16">
            <h2 className="text-3xl font-bold tracking-tight">Start with this month's expenses.</h2>
            <p className="mx-auto mt-3 max-w-lg text-brand-100">
              It takes a minute to sign up. Your future tax-season self will thank you.
            </p>
            <button
              type="button"
              onClick={onGetStarted}
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-medium text-brand-800 hover:bg-brand-50"
            >
              Create your free account
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between dark:text-stone-400">
          <p>© {new Date().getFullYear()} Every Penni. Made in Canada.</p>
          <p>Every Penni helps you keep records. It isn't tax or legal advice.</p>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ eyebrow, title, body }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <p className="text-sm font-semibold tracking-wide text-brand-700 uppercase dark:text-brand-400">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-3xl font-bold tracking-tight">{title}</h2>
      {body && <p className="mt-3 text-stone-600 dark:text-stone-300">{body}</p>}
    </div>
  );
}

function Feature({ icon, title, body, planned = false }) {
  const Icon = icon;
  return (
    <div
      className={`rounded-2xl border p-6 ${
        planned
          ? "border-dashed border-stone-300 dark:border-stone-700"
          : "border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-800/50"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
          <Icon size={20} aria-hidden="true" />
        </div>
        {planned && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            Coming soon
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-stone-600 dark:text-stone-300">{body}</p>
    </div>
  );
}

function PriceCard({ name, price, period, note, items, action, muted = false }) {
  return (
    <div
      className={`flex flex-col rounded-2xl border p-6 ${
        muted
          ? "border-dashed border-stone-300 dark:border-stone-700"
          : "border-brand-600 shadow-lg shadow-brand-900/5 dark:border-brand-500"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{name}</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            muted
              ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
              : "bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200"
          }`}
        >
          {note}
        </span>
      </div>
      <p className="mt-4">
        <span className="text-4xl font-bold tabular-nums">{price}</span>
        {period && <span className="text-stone-500 dark:text-stone-400"> {period}</span>}
        <span className="ml-1 text-sm text-stone-500 dark:text-stone-400">CAD</span>
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-stone-700 dark:text-stone-300">
            <Check size={18} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// A static picture of the dashboard, drawn with the same styles as the real one.
function ProductPreview() {
  const days = [18, 6, 0, 32, 9, 14, 4, 0, 21, 11, 7, 26, 3, 12, 16];
  const rows = [
    { icon: Receipt, name: "Coffee with a client", cat: "Food", amount: "$12.40" },
    { icon: Car, name: "Gas, client visit", cat: "Transport", amount: "$68.20" },
    { icon: Calculator, name: "Internet bill", cat: "Utilities", amount: "$110.00" },
  ];

  return (
    <div aria-hidden="true" className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-100 to-transparent dark:from-brand-900/30" />
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xl shadow-stone-900/5 dark:border-stone-700 dark:bg-stone-800">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Spent in {new Date().toLocaleString("en-CA", { month: "long" })}
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">$1,231.29</p>
          </div>
          <p className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
            62% of budget
          </p>
        </div>

        <div className="mt-4 flex h-16 items-end gap-1">
          {days.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-sm ${i === days.length - 1 ? "bg-brand-600" : "bg-brand-200 dark:bg-brand-800"}`}
              style={{ height: `${Math.max(h, 2) * 3}%` }}
            />
          ))}
        </div>

        <div className="mt-5 space-y-1 border-t border-stone-100 pt-4 dark:border-stone-700">
          <p className="pb-1 text-xs font-medium text-stone-500 dark:text-stone-400">Today</p>
          {rows.map((row) => (
            <div key={row.name} className="flex items-center gap-3 py-1.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300">
                <row.icon size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{row.name}</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{row.cat}</p>
              </div>
              <p className="text-sm font-medium tabular-nums">{row.amount}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500 dark:bg-stone-900/50 dark:text-stone-400">
          <ShieldCheck size={15} className="text-brand-600 dark:text-brand-400" />
          Only you can see your expenses
        </div>
      </div>
    </div>
  );
}
