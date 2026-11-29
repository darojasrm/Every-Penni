-- 005: T2125 lines on categories, and default business categories.
-- Safe to run more than once: columns are only added if missing, and each
-- default category is inserted only if it doesn't exist yet (its line and
-- deductible % are refreshed if it does).
--
-- t2125_line     = the line of form T2125 (Part 5, business expenses) the category
--                  goes on. NULL = everyday category, not on the form.
-- deductible_pct = how much of a business expense can be deducted (meals: 50 %).
--
-- Line numbers to be confirmed by a CPA before the summary is offered as final.
-- Keep this list in sync with db/seed.sql.

ALTER TABLE categories
    ADD COLUMN IF NOT EXISTS t2125_line SMALLINT;

ALTER TABLE categories
    ADD COLUMN IF NOT EXISTS deductible_pct SMALLINT NOT NULL DEFAULT 100
        CHECK (deductible_pct BETWEEN 0 AND 100);

WITH business(name, color, t2125_line, deductible_pct) AS (
    VALUES
    ('Advertising & marketing', 'orange', 8521, 100),
    ('Meals with clients',      'red',    8523, 50),
    ('Insurance',               'purple', 8690, 100),
    ('Bank fees & interest',    'gray',   8710, 100),
    ('Licences & memberships',  'blue',   8760, 100),
    ('Office & software',       'black',  8810, 100),
    ('Office supplies',         'yellow', 8811, 100),
    ('Professional fees',       'green',  8860, 100),
    ('Business rent',           'purple', 8910, 100),
    ('Repairs & maintenance',   'gray',   8960, 100),
    ('Business travel',         'blue',   9200, 100),
    ('Phone & internet',        'yellow', 9220, 100),
    ('Delivery & shipping',     'orange', 9275, 100),
    ('Vehicle expenses',        'blue',   9281, 100),
    ('Home office',             'green',  9945, 100),
    ('Other business expenses', 'black',  9270, 100)
),
updated AS (
    UPDATE categories c
    SET t2125_line = b.t2125_line, deductible_pct = b.deductible_pct
    FROM business b
    WHERE c.user_id IS NULL AND c.name = b.name
    RETURNING c.name
)
INSERT INTO categories (name, color, is_default, t2125_line, deductible_pct)
SELECT b.name, b.color, true, b.t2125_line, b.deductible_pct
FROM business b
WHERE NOT EXISTS (
    SELECT 1 FROM categories c WHERE c.user_id IS NULL AND c.name = b.name
);
