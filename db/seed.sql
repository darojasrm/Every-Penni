-- Seed Default Categories (IMPORTANT)
-- color must be one of: red, blue, purple, yellow, gray, green, orange, black
INSERT INTO categories (name, color, is_default)
VALUES
('Food', 'orange', true),
('Transport', 'blue', true),
('Rent', 'purple', true),
('Entertainment', 'red', true),
('Utilities', 'yellow', true),
('Health', 'green', true),
('Shopping', 'gray', true);

-- Business categories with their T2125 line (keep in sync with
-- migrations/005_t2125_categories.sql). Meals are 50 % deductible.
INSERT INTO categories (name, color, is_default, t2125_line, deductible_pct)
VALUES
('Advertising & marketing', 'orange', true, 8521, 100),
('Meals with clients',      'red',    true, 8523, 50),
('Insurance',               'purple', true, 8690, 100),
('Bank fees & interest',    'gray',   true, 8710, 100),
('Licences & memberships',  'blue',   true, 8760, 100),
('Office & software',       'black',  true, 8810, 100),
('Office supplies',         'yellow', true, 8811, 100),
('Professional fees',       'green',  true, 8860, 100),
('Business rent',           'purple', true, 8910, 100),
('Repairs & maintenance',   'gray',   true, 8960, 100),
('Business travel',         'blue',   true, 9200, 100),
('Phone & internet',        'yellow', true, 9220, 100),
('Delivery & shipping',     'orange', true, 9275, 100),
('Vehicle expenses',        'blue',   true, 9281, 100),
('Home office',             'green',  true, 9945, 100),
('Other business expenses', 'black',  true, 9270, 100);
