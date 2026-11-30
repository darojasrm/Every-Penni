-- 006: how each user uses Every Penni, and business vs personal income.
-- Safe to run more than once: columns are only added if missing.
--
-- usage_mode = 'personal' (personal spending only, no tax features),
--              'business' (self-employed: everything),
--              'both'     (job + side business: everything, personal by default),
--              NULL       (not chosen yet: the app asks once after login).
-- Existing users stay NULL, so they're asked too. Nothing is deleted when it changes.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS usage_mode VARCHAR(10)
        CHECK (usage_mode IN ('personal', 'business', 'both'));

-- Income can be business (a client payment: counts for GST/HST and the T2125)
-- or personal (a salary, a tax refund…: never on the tax side).
-- Everything logged so far was client payments, so existing rows stay business.
ALTER TABLE incomes
    ADD COLUMN IF NOT EXISTS is_business BOOLEAN NOT NULL DEFAULT TRUE;
