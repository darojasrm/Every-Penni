-- 002: income records (client payments).
-- Safe to run more than once: every statement checks before creating.
--
-- amount            = what the client paid for the work, BEFORE GST/HST.
--                     This is the figure the $30,000 small-supplier threshold uses.
-- gst_hst_collected = the GST/HST charged on top, if any (NULL = none / not registered).

CREATE TABLE IF NOT EXISTS incomes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    gst_hst_collected DECIMAL(10,2) CHECK (gst_hst_collected >= 0),
    client VARCHAR(200),
    description TEXT,
    income_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_incomes_user_date ON incomes(user_id, income_date);

DROP TRIGGER IF EXISTS update_incomes_updated_at ON incomes;
CREATE TRIGGER update_incomes_updated_at
BEFORE UPDATE ON incomes
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
