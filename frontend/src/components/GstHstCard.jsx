import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import Card, { Skeleton } from "./ui/Card";
import { formatCurrency, formatWholeCurrency } from "../utils/format";
import { findProvince, taxLabel } from "../utils/tax";

// Not registered: how close you are to the $30,000 small-supplier limit.
// Registered: GST/HST collected minus GST/HST paid on business costs (input tax
// credits) = roughly what you'll owe for the quarter and the year so far.
export default function GstHstCard({ profile, summary, loading, onOpenTaxProfile }) {
  // No province yet: the banner above the dashboard already asks for it.
  if (profile && !profile.province) return null;

  if (loading || !profile || !summary) {
    return (
      <Card>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-7 w-56" />
        <Skeleton className="mt-4 h-2.5 w-full" />
      </Card>
    );
  }

  return profile.gst_hst_registered ? (
    <Balance profile={profile} summary={summary} />
  ) : (
    <Threshold summary={summary} onOpenTaxProfile={onOpenTaxProfile} />
  );
}

function Threshold({ summary, onOpenTaxProfile }) {
  const { limit, quarters, four_quarter_income: total, over_limit: over } = summary.threshold;
  const pct = Math.min((total / limit) * 100, 100);
  const close = !over && pct >= 70;

  const tone = over
    ? { bar: "bg-red-500", text: "text-red-700 dark:text-red-400", Icon: AlertTriangle }
    : close
      ? { bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", Icon: AlertTriangle }
      : { bar: "bg-brand-500", text: "text-brand-700 dark:text-brand-300", Icon: CheckCircle2 };

  const message = over
    ? `You've passed ${formatWholeCurrency(limit)}. You likely have to register for GST/HST now; check the deadline with the CRA or your accountant.`
    : close
      ? `You're getting close. Once you pass ${formatWholeCurrency(limit)} you'll have to register for GST/HST.`
      : "You don't have to register for GST/HST yet.";

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-sm text-stone-500 dark:text-stone-400">GST/HST registration limit</h2>
        <p className="text-xs text-stone-400">
          {quarters[0].label} – {quarters[3].label} (so far)
        </p>
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
        {formatCurrency(total)}{" "}
        <span className="text-base font-normal text-stone-400">of {formatWholeCurrency(limit)}</span>
      </p>

      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
        role="progressbar"
        aria-label="Income towards the GST/HST registration limit"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.round(total)}
      >
        <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${pct}%` }} />
      </div>

      <dl className="mt-3 grid grid-cols-4 gap-2 text-xs">
        {quarters.map((q) => (
          <div key={q.start}>
            <dt className="text-stone-400">{q.label}</dt>
            <dd className="font-medium text-stone-700 tabular-nums dark:text-stone-300">
              {formatCurrency(q.income)}
            </dd>
          </div>
        ))}
      </dl>

      <div className={`mt-4 flex flex-wrap items-start gap-2 text-sm ${tone.text}`}>
        <tone.Icon size={16} className="mt-0.5 shrink-0" />
        <p className="min-w-0 flex-1">{message}</p>
        {over && (
          <button
            type="button"
            onClick={onOpenTaxProfile}
            className="ml-6 basis-full text-left text-sm font-medium text-stone-700 underline underline-offset-2 hover:text-stone-900 sm:ml-0 sm:basis-auto dark:text-stone-300 dark:hover:text-white"
          >
            I'm registered
          </button>
        )}
      </div>
    </Card>
  );
}

function Balance({ profile, summary }) {
  const province = findProvince(profile.province);
  const { quarter, year } = summary;

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-sm text-stone-500 dark:text-stone-400">
          {province?.tax === "HST" ? "HST" : "GST"} for {quarter.label} (so far)
        </h2>
        <p className="text-xs text-stone-400">{taxLabel(province)}</p>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)] sm:items-end">
        <div>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatCurrency(Math.abs(quarter.net))}
          </p>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {quarter.net >= 0 ? "estimated to pay the CRA" : "estimated refund"}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          <Figure label="Collected" value={quarter.collected} />
          <Figure label="Paid on costs" value={quarter.paid} prefix="−" />
          <Figure
            label={`${year.start.slice(0, 4)} so far`}
            value={Math.abs(year.net)}
            note={year.net >= 0 ? "to pay" : "refund"}
          />
        </dl>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-stone-500 dark:text-stone-400">
        <Info size={14} className="mt-px shrink-0" />
        Estimate from what you've logged: GST/HST on your invoices minus GST/HST on the business share
        of your expenses.
        {province?.otherTax ? ` ${province.otherTax.split(" ").pop()} isn't included.` : ""} Not tax
        advice.
      </p>
    </Card>
  );
}

function Figure({ label, value, prefix = "", note }) {
  return (
    <div>
      <dt className="text-xs text-stone-400">{label}</dt>
      <dd className="font-medium tabular-nums">
        {prefix}
        {formatCurrency(value)}
        {note && <span className="ml-1 text-xs font-normal text-stone-400">{note}</span>}
      </dd>
    </div>
  );
}
