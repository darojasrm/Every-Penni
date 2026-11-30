// How someone uses Every Penni decides what the dashboard shows.
//   personal: personal spending only (no income, GST/HST or T2125)
//   business: self-employed, everything; new expenses are business
//   both:     a job plus a side business; everything, new expenses are personal
export const USAGE_OPTIONS = [
  {
    value: "personal",
    title: "Personal spending",
    body: "Track what you spend and stay on budget. Free.",
  },
  {
    value: "business",
    title: "I'm self-employed",
    body: "Freelancer or sole proprietor: income, GST/HST and your T2125.",
  },
  {
    value: "both",
    title: "Both: a job and a side business",
    body: "Personal spending plus the tax side of your side income.",
  },
];

export const usageLabel = (mode) =>
  ({ personal: "Personal", business: "Self-employed", both: "Personal + business" })[mode] ||
  "Not set";

// What to show. Until the user picks (or if the profile couldn't load), behave
// as before this setting existed: everything on, new expenses business.
export const usageFeatures = (mode) => ({
  // Tax side: business income, GST/HST card, T2125, tax profile.
  business: mode !== "personal",
  defaultBusinessPct: mode === "personal" || mode === "both" ? 0 : 100,
  // Income: personal mode logs only personal income (salary…), self-employed
  // only business income, "both" picks per entry and starts on personal.
  incomeKind: mode === "personal" ? "personal" : mode === "both" ? "choose" : "business",
});
