import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import {
  ArrowRight,
  Briefcase,
  Camera,
  Car,
  Check,
  ChevronDown,
  Download,
  FileText,
  Gauge,
  Layers,
  Moon,
  PiggyBank,
  Receipt,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sun,
  Wallet,
} from "lucide-react";
import Logo from "../components/ui/Logo";

// Rule for this page: only what the app does today goes under "available now".
// Everything else is labelled as coming, so the page never promises a feature
// that isn't there.

// The three ways to use the app (same as the "How will you use Loonly?"
// question after sign-up).
const AUDIENCES = [
  {
    icon: Briefcase,
    title: "Self-employed",
    body: "Freelancers and sole proprietors: track client payments and business costs, keep an eye on GST/HST and get your T2125 numbers ready.",
  },
  {
    icon: Layers,
    title: "A job and a side hustle",
    body: "Keep your salary and your side income apart. Only the business side counts for GST/HST and the T2125, so nothing gets mixed up.",
    highlight: true,
  },
  {
    icon: Wallet,
    title: "Personal spending",
    body: "Just want to know where your money goes? Track income and spending, set a monthly budget and see what you save. Free.",
  },
];

const AVAILABLE = [
  {
    icon: Receipt,
    title: "Income and expenses in seconds",
    body: "Log an expense or a payment in a few taps, on your phone or your laptop. Mark it business, personal or partly business (like a phone you use 30% for work).",
  },
  {
    icon: Gauge,
    title: "GST/HST tracker",
    body: "See how close you are to the $30,000 registration limit. Once you're registered, see roughly what you'll owe each quarter, and add 13% HST (or your province's rate) in one tap.",
  },
  {
    icon: FileText,
    title: "T2125 summary",
    body: "Business expenses grouped by the lines of the T2125 form, meals at 50%, and the business share of mixed costs. Export it for your accountant or print it.",
  },
  {
    icon: PiggyBank,
    title: "Budget and monthly overview",
    body: "What came in, what went out and what's left, how it compares with last month, and a monthly budget that warns you before you overspend.",
  },
  {
    icon: Download,
    title: "Your data, your way",
    body: "Export income and expenses to CSV whenever you like. It opens straight in Excel or Google Sheets.",
  },
  {
    icon: Smartphone,
    title: "Made for your phone too",
    body: "Works in any browser, with a quick add button and dark mode. Nothing to install.",
  },
];

const COMING = [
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
  {
    icon: Repeat,
    title: "Recurring expenses",
    body: "Rent, phone, software: add them once and they log themselves every month.",
  },
];

const FAQ = [
  {
    q: "Is it free?",
    a: "Yes. During early access every feature is free, and you don't need a card to sign up. Later, tracking your personal spending stays free and the tax features (GST/HST and T2125) move to a Pro plan. You'll be told well before anything changes.",
  },
  {
    q: "I have a regular job and a small side business. Is it for me?",
    a: "Yes, that's one of the cases it's built for. Log your salary as personal income and client payments as business income. Only the business side counts towards the GST/HST limit and goes into the T2125 summary.",
  },
  {
    q: "Does it replace my accountant?",
    a: "No. Loonly keeps your records tidy so your accountant (or your tax software) has less to chase. The GST/HST and T2125 numbers are estimates from what you've logged, not tax or legal advice.",
  },
  {
    q: "Does it work in my province?",
    a: "Yes, in every province and territory, in Canadian dollars. It knows your GST or HST rate. Provincial sales taxes such as PST and Quebec's QST aren't tracked yet.",
  },
  {
    q: "Is my data safe?",
    a: "Your password is stored hashed (never in plain text), every connection is encrypted, and only you can see your records. You can export everything to CSV whenever you like.",
  },
];

export default function LandingPage({ onGetStarted, onLogIn, onTryDemo, demoLoading, demoError }) {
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
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-stone-700 hover:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium whitespace-nowrap text-white hover:bg-brand-700"
          >
            Start free
          </button>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pt-10 pb-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 dark:bg-brand-900/40 dark:text-brand-200">
              For Canadian freelancers and side hustlers
            </p>
            <h1 className="mt-5 text-4xl leading-[1.1] font-bold tracking-tight md:text-[3.4rem]">
              Track every dollar. Be ready for tax time.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-600 dark:text-stone-300">
              Loonly keeps your income and expenses in one place, tells you when you need a
              GST/HST number, and has your T2125 numbers ready for your accountant. Just tracking
              personal spending? That's free.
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
              <button
                type="button"
                onClick={onTryDemo}
                disabled={demoLoading}
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 px-5 py-3 font-medium text-stone-700 hover:bg-white disabled:cursor-wait disabled:opacity-70 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {demoLoading ? "Opening the demo…" : "Try the demo"}
              </button>
            </div>

            <div aria-live="polite" className="mt-3 text-sm">
              {demoLoading && (
                <p className="text-stone-500 dark:text-stone-400">
                  Setting up a demo account with sample data. If the server was asleep, this can
                  take up to a minute.
                </p>
              )}
              {demoError && <p className="text-red-600 dark:text-red-400">{demoError}</p>}
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-500 dark:text-stone-400">
              {["Free during early access", "No card needed", "In Canadian dollars"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check size={16} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <ProductPreview />
        </section>

        {/* Who it's for */}
        <section className="border-y border-stone-200 bg-white py-20 dark:border-stone-800 dark:bg-stone-950/40">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle
              eyebrow="Who it's for"
              title="One app, however you earn"
              body="When you sign up, tell Loonly how you use it. It only shows what you need, and you can change it any time."
            />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {AUDIENCES.map((a) => (
                <div
                  key={a.title}
                  className={`rounded-2xl border p-6 ${
                    a.highlight
                      ? "border-brand-300 bg-brand-50 dark:border-brand-800 dark:bg-brand-500/10"
                      : "border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-800/50"
                  }`}
                >
                  <IconBox icon={a.icon} />
                  <h3 className="mt-4 text-lg font-semibold">{a.title}</h3>
                  <p className="mt-1.5 text-stone-600 dark:text-stone-300">{a.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Available now */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-20">
          <SectionTitle eyebrow="Available now" title="Everything tax time asks for" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AVAILABLE.map((f) => (
              <Feature key={f.title} {...f} />
            ))}
          </div>
        </section>

        {/* Coming next */}
        <section className="border-y border-stone-200 bg-white py-20 dark:border-stone-800 dark:bg-stone-950/40">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle
              eyebrow="Coming next"
              title="On the roadmap"
              body="These aren't in the app yet."
            />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {COMING.map((f) => (
                <Feature key={f.title} {...f} planned />
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="mx-auto max-w-4xl px-4 py-20">
          <SectionTitle
            eyebrow="Pricing"
            title="Free during early access"
            body="Every feature is free while Loonly is in early access. This is the plan for later, in Canadian dollars."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <PriceCard
              name="Personal"
              price="$0"
              note="Free, always"
              items={[
                "Income and expenses",
                "Monthly budget and overview",
                "Categories and filters",
                "CSV export",
              ]}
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
              note="Free in early access"
              muted
              items={[
                "Everything in Personal",
                "Business and personal side by side",
                "GST/HST tracker",
                "T2125 summary for your accountant",
              ]}
            />
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 pb-20">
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
            <h2 className="text-3xl font-bold tracking-tight">Start with this month.</h2>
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
          <p>© {new Date().getFullYear()} Loonly. Made in Canada.</p>
          <p>Loonly helps you keep records. It isn't tax or legal advice.</p>
          <p className="flex gap-4">
            <a href="#privacy" className="hover:text-stone-800 hover:underline dark:hover:text-stone-200">
              Privacy
            </a>
            <a href="#terms" className="hover:text-stone-800 hover:underline dark:hover:text-stone-200">
              Terms
            </a>
          </p>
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

function IconBox({ icon }) {
  const Icon = icon;
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
      <Icon size={20} aria-hidden="true" />
    </div>
  );
}

function Feature({ icon, title, body, planned = false }) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        planned
          ? "border-dashed border-stone-300 dark:border-stone-700"
          : "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-800/50"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <IconBox icon={icon} />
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
          ? "border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-800/50"
          : "border-brand-600 bg-white shadow-lg shadow-brand-900/5 dark:border-brand-500 dark:bg-stone-800/50"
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

// A static picture of the dashboard for someone with a job and a side business,
// drawn with the same styles as the real one.
function ProductPreview() {
  const month = new Date().toLocaleString("en-CA", { month: "long" });
  const rows = [
    { icon: Briefcase, name: "Northwind Studio", sub: "Client payment · + $312.00 HST", amount: "+$2,400.00", income: true },
    { icon: Wallet, name: "Employer", sub: "Personal", amount: "+$3,200.00", income: true },
    { icon: Smartphone, name: "Phone bill", sub: "Phone & internet · 40% business", amount: "$65.00" },
  ];

  return (
    <div aria-hidden="true" className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-100 to-transparent dark:from-brand-900/30" />
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl shadow-stone-900/5 dark:border-stone-700 dark:bg-stone-800">
        <div className="grid grid-cols-3 divide-x divide-stone-100 rounded-xl border border-stone-100 dark:divide-stone-700 dark:border-stone-700">
          {[
            ["Business income", "$2,400"],
            ["Business costs", "$412"],
            ["Earned", "$1,988"],
          ].map(([label, value]) => (
            <div key={label} className="px-3 py-2.5">
              <p className="text-[11px] text-stone-500 dark:text-stone-400">{label}</p>
              <p className="text-base font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-stone-100 px-3.5 py-3 dark:border-stone-700">
          <div className="flex items-baseline justify-between">
            <p className="text-xs text-stone-500 dark:text-stone-400">GST/HST registration limit</p>
            <p className="text-[11px] text-stone-400">last 4 quarters</p>
          </div>
          <p className="mt-0.5 text-lg font-semibold tabular-nums">
            $18,400 <span className="text-sm font-normal text-stone-400">of $30,000</span>
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-700">
            <div className="h-full w-[61%] rounded-full bg-brand-500" />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-brand-700 dark:text-brand-300">
            <ShieldCheck size={13} />
            You don't have to register yet.
          </p>
        </div>

        <div className="rounded-xl border border-stone-100 px-3.5 py-2 dark:border-stone-700">
          <p className="pt-1 pb-1.5 text-[11px] font-medium text-stone-500 uppercase dark:text-stone-400">
            {month}
          </p>
          {rows.map((row) => (
            <div key={row.name} className="flex items-center gap-3 py-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  row.income
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                    : "bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300"
                }`}
              >
                <row.icon size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{row.name}</p>
                <p className="truncate text-xs text-stone-500 dark:text-stone-400">{row.sub}</p>
              </div>
              <p
                className={`text-sm font-medium tabular-nums ${
                  row.income ? "text-brand-700 dark:text-brand-300" : ""
                }`}
              >
                {row.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
