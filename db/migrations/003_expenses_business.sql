-- 003: business vs personal expenses, and the GST/HST paid on them.
-- Safe to run more than once: columns are only added if missing.
--
-- business_use_pct = how much of the expense is for the business:
--                    100 = business, 0 = personal, 30 = e.g. a phone used 30 % for work.
--                    Existing expenses become 100 (business), as agreed for the MVP.
-- gst_hst_paid     = GST/HST included in the expense (NULL = unknown / none).
--                    Needed later to claim input tax credits.

ALTER TABLE expenses
    ADD COLUMN IF NOT EXISTS business_use_pct SMALLINT NOT NULL DEFAULT 100
        CHECK (business_use_pct BETWEEN 0 AND 100);

ALTER TABLE expenses
    ADD COLUMN IF NOT EXISTS gst_hst_paid DECIMAL(10,2)
        CHECK (gst_hst_paid >= 0);
