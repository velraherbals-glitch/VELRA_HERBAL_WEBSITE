-- Migration: Velra Herbal Customer Accounts and BI Extensions

-- 1. Alter customers table for password storage and verification
ALTER TABLE customers ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP WITH TIME ZONE;

-- 2. Alter products table for Cost of Goods Sold (COGS) tracking
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_price DECIMAL(10, 2) DEFAULT 0.00;

-- Update seeded products' cost prices to approximately 40% of retail price
UPDATE products SET cost_price = ROUND(price * 0.40, 2) WHERE cost_price = 0.00;

-- 3. Create customer refresh tokens session table
CREATE TABLE IF NOT EXISTS customer_refresh_tokens (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create customer addresses table
CREATE TABLE IF NOT EXISTS customer_addresses (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL, -- Name for address e.g. "Rahul Sharma"
    phone VARCHAR(50) NOT NULL,
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Indexes for optimization
CREATE INDEX IF NOT EXISTS idx_customer_refresh_tokens_customer_id ON customer_refresh_tokens(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_addresses_customer_id ON customer_addresses(customer_id);
