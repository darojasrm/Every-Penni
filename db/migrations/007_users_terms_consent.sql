-- 007: record when a user accepted the terms of use and privacy policy.
-- Safe to run more than once: columns are only added if missing.
--
-- Quebec's Law 25 and PIPEDA expect us to be able to show that a user agreed,
-- and to which version. Accounts created before this stay NULL.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS terms_version VARCHAR(20);
