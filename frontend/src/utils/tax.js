// Sales tax by province or territory, as it applies to a self-employed person
// registered for GST/HST. Rates last reviewed November 2026; check them with the
// CRA before relying on them (they change, e.g. Nova Scotia went from 15 % to 14 %
// HST on April 1, 2025).
//
// rate       = what you charge and track in Every Penni (GST or HST), as a fraction.
// otherTax   = a separate provincial tax Every Penni doesn't track yet.
export const PROVINCES = [
  { code: "AB", name: "Alberta", tax: "GST", rate: 0.05 },
  { code: "BC", name: "British Columbia", tax: "GST", rate: 0.05, otherTax: "7% PST" },
  { code: "MB", name: "Manitoba", tax: "GST", rate: 0.05, otherTax: "7% RST" },
  { code: "NB", name: "New Brunswick", tax: "HST", rate: 0.15 },
  { code: "NL", name: "Newfoundland and Labrador", tax: "HST", rate: 0.15 },
  { code: "NS", name: "Nova Scotia", tax: "HST", rate: 0.14 },
  { code: "NT", name: "Northwest Territories", tax: "GST", rate: 0.05 },
  { code: "NU", name: "Nunavut", tax: "GST", rate: 0.05 },
  { code: "ON", name: "Ontario", tax: "HST", rate: 0.13 },
  { code: "PE", name: "Prince Edward Island", tax: "HST", rate: 0.15 },
  { code: "QC", name: "Quebec", tax: "GST", rate: 0.05, otherTax: "9.975% QST" },
  { code: "SK", name: "Saskatchewan", tax: "GST", rate: 0.05, otherTax: "6% PST" },
  { code: "YT", name: "Yukon", tax: "GST", rate: 0.05 },
];

export const findProvince = (code) => PROVINCES.find((p) => p.code === code) || null;

// "13% HST", "5% GST"
export const taxLabel = (province) =>
  province ? `${Math.round(province.rate * 1000) / 10}% ${province.tax}` : "";

// The rate to suggest on invoices, or null when the user doesn't charge GST/HST
// (not registered, or no province set).
export const chargedTax = (profile) => {
  if (!profile?.gst_hst_registered) return null;
  return findProvince(profile.province);
};

// GST/HST is registration-mandatory above this, over four consecutive quarters.
export const SMALL_SUPPLIER_LIMIT = 30000;
