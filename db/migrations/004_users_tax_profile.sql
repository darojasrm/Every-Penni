-- 004: tax profile on the user.
-- Safe to run more than once: columns are only added if missing.
--
-- province           = two-letter code (ON, QC, BC…) or NULL if not set yet.
--                      It decides the sales tax rate (5 % GST, 13 % HST in Ontario…).
-- gst_hst_registered = whether the user has a GST/HST number and charges it.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS province CHAR(2)
        CHECK (province IN ('AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'));

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS gst_hst_registered BOOLEAN NOT NULL DEFAULT FALSE;
