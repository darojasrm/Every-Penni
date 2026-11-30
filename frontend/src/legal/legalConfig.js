// The facts the privacy policy and terms depend on, in one place.
// Fill in the empty values before inviting real users: while any is empty the
// pages show a "draft" notice. Have a lawyer review both pages before charging.
export const LEGAL = {
  // Must match TERMS_VERSION in backend/src/routes/auth.js.
  version: "2026-11-29",
  lastUpdated: "November 29, 2026",

  // Person in charge of protecting personal information (Quebec's Law 25:
  // by default the business owner) and how to reach them about privacy.
  personInCharge: "",
  contactEmail: "",

  // Where data is stored. From the Neon and Render dashboards (Nov 2026).
  providers: [
    { name: "Neon", role: "Database (your account and records)", location: "United States (AWS US East, N. Virginia)" },
    { name: "Render", role: "Application server", location: "United States (Oregon)" },
    { name: "Vercel", role: "Website hosting", location: "Global network, United States company" },
  ],
};

export const legalIsDraft = () => !LEGAL.personInCharge || !LEGAL.contactEmail;

// "[to be added]" placeholder for anything not filled in yet.
export const orPending = (value) => value || "[to be added]";
