-- Migration: Velra Herbal E-Commerce Production Database Enhancements

-- 1. Add detailed inventory columns to products table if they don't exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS reorder_level INT DEFAULT 15;
ALTER TABLE products ADD COLUMN IF NOT EXISTS min_stock INT DEFAULT 5;
ALTER TABLE products ADD COLUMN IF NOT EXISTS max_stock INT DEFAULT 500;
ALTER TABLE products ADD COLUMN IF NOT EXISTS last_restocked_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS last_sold_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS inventory_status VARCHAR(50) DEFAULT 'In Stock';

-- 2. Add detailed stock transaction tracking columns to inventory_transactions table
ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS old_stock INT;
ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS new_stock INT;
ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS created_by VARCHAR(255) DEFAULT 'system';

-- 3. Drop existing trigger and function if they exist
DROP TRIGGER IF EXISTS trg_update_stock ON inventory_transactions;
DROP FUNCTION IF EXISTS update_product_stock();

-- 4. Create trigger function to handle stock calculation and product updates BEFORE INSERT
CREATE OR REPLACE FUNCTION handle_inventory_transaction()
RETURNS TRIGGER AS $$
DECLARE
    v_old_stock INT;
    v_new_stock INT;
    v_min_stock INT;
    v_reorder_level INT;
BEGIN
    -- Select current stock, min_stock, and reorder_level, locking the row for updates
    SELECT stock_quantity, min_stock, reorder_level 
    INTO v_old_stock, v_min_stock, v_reorder_level
    FROM products 
    WHERE id = NEW.product_id
    FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product with ID % not found', NEW.product_id;
    END IF;

    -- Calculate stock levels
    v_old_stock := COALESCE(v_old_stock, 0);
    v_new_stock := v_old_stock + NEW.quantity;
    
    -- Assign values to the transaction row before insertion
    NEW.old_stock := v_old_stock;
    NEW.new_stock := v_new_stock;
    NEW.created_at := COALESCE(NEW.created_at, CURRENT_TIMESTAMP);

    -- Update products table properties
    UPDATE products
    SET 
        stock_quantity = v_new_stock,
        last_restocked_date = CASE 
            WHEN NEW.quantity > 0 AND NEW.transaction_type IN ('purchase', 'adjustment', 'return') THEN NEW.created_at
            ELSE last_restocked_date
        END,
        last_sold_date = CASE 
            WHEN NEW.quantity < 0 AND NEW.transaction_type = 'sale' THEN NEW.created_at
            ELSE last_sold_date
        END,
        inventory_status = CASE 
            WHEN v_new_stock <= 0 THEN 'Out Of Stock'
            WHEN v_new_stock <= v_min_stock THEN 'Critical Stock'
            WHEN v_new_stock <= v_reorder_level THEN 'Low Stock'
            ELSE 'In Stock'
        END,
        status = CASE 
            WHEN v_new_stock <= 0 THEN 'out_of_stock'
            ELSE 'active'
        END
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. Create BEFORE INSERT trigger to run for each row
DROP TRIGGER IF EXISTS trg_handle_inventory_transaction ON inventory_transactions;
CREATE TRIGGER trg_handle_inventory_transaction
BEFORE INSERT ON inventory_transactions
FOR EACH ROW
EXECUTE FUNCTION handle_inventory_transaction();

-- 6. Update existing products status alignment based on stock
UPDATE products
SET inventory_status = CASE 
    WHEN stock_quantity <= 0 THEN 'Out Of Stock'
    WHEN stock_quantity <= COALESCE(min_stock, 5) THEN 'Critical Stock'
    WHEN stock_quantity <= COALESCE(reorder_level, 15) THEN 'Low Stock'
    ELSE 'In Stock'
END
WHERE inventory_status IS NULL OR inventory_status = 'In Stock';

-- 7. Add performance indexes for foreign keys to optimize queries
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_product_id ON inventory_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
