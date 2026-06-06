-- Seed Roles
INSERT INTO roles (role_name, description) VALUES
('superadmin', 'Full control over the system, products, orders, inventory, and user management.'),
('admin', 'Management of products, orders, and inventory.'),
('manager', 'View-only access and order processing capability.')
ON CONFLICT (role_name) DO NOTHING;

-- Seed Permissions
INSERT INTO permissions (permission_name, description) VALUES
('manage_products', 'Create, update, and delete products'),
('view_products', 'View product details'),
('manage_orders', 'Process and update orders'),
('view_orders', 'View order list and details'),
('manage_inventory', 'Adjust inventory levels'),
('view_dashboard', 'Access admin dashboard metrics')
ON CONFLICT (permission_name) DO NOTHING;

-- Seed default admin user (email: admin@velraherbal.com, password: adminpassword123)
-- Password hash generated using bcrypt ($2b$10$tU4cU/u73rCMUzHKeVDmO.ntji19Kwh8g.TJ.U1at.9r4RY.FfbVG)
INSERT INTO admins (name, email, password_hash, role) VALUES
('Velra Admin', 'admin@velraherbal.com', '$2b$10$tU4cU/u73rCMUzHKeVDmO.ntji19Kwh8g.TJ.U1at.9r4RY.FfbVG', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Seed Products
INSERT INTO products (sku, name, category, description, weight, price, stock_quantity, status) VALUES
('glow-face', 'Velra Glow Face Pack', 'face', 'Indulge in a premium glow-enhancing herbal facial treatment. Expertly formulated with absolute purity to gently clarify, nourish, and support healthy-looking, luminous skin.', '25g', 69.00, 150, 'active'),
('hair-care', 'Velra Hair Care Pack', 'hair', 'An intensive organic botanical treatment for your locks. Combining active Ayurvedic elements to deeply nourish hair roots, cleanse the scalp, and promote healthy-looking, glossy hair.', '25g', 79.00, 120, 'active'),
('orange-glow', 'Velra Orange Glow Pack', 'face', 'A luxury vitamin-c infused herbal pack designed to rejuvenate tired, dull skin. Experience immediate citric freshness while working to brighten skin tone and smooth texture.', '25g', 69.00, 100, 'active'),
('acne-care', 'Velra Acne Care Pack', 'face', 'A powerful combination of nature''s best skin purifiers. Specifically formulated to control excess sebum, deeply cleanse clogged pores, and soothe acne-prone skin types.', '25g', 79.00, 90, 'active'),
('hair-spa', 'Velra Hair Spa Pack', 'hair', 'Bring the luxury of a professional spa home. A deeply conditioning blend of protein-rich hibiscus and hydrating aloe vera that transforms dry, frizzy hair into silky soft strands.', '25g', 89.00, 80, 'active'),
('skin-soft', 'Velra Skin Soft Pack', 'face', 'Reclaim baby-soft texture with this gentle exfoliating and hydrating mask. Uses nutrient-dense green gram and calming aloe to repair, soften, and renew skin resilience.', '25g', 69.00, 110, 'active'),
('mini-booster', 'Velra Mini Hair Booster', 'hair', 'A highly concentrated herbal powder formulation that acts as a vital booster for hair density and scalp health. Rich in natural amino acids, vitamins, and minerals.', '25g', 79.00, 95, 'active'),
('premium-box', 'Velra Premium Box', 'combo', 'Uncompromised luxury and complete care. The Velra Premium Box contains all seven of our premium herbal packs, giving you a full, holistic face-to-hair beauty routine.', 'Bundle', 499.00, 50, 'active'),
('daily-care-box', 'Velra Daily Care Box', 'combo', 'Maintain flawless skin and vibrant hair. This daily curation gathers our top four essential skincare and haircare packs to ensure consistent nourishment.', 'Bundle', 299.00, 60, 'active'),
('trial-box', 'Velra Trial Box', 'combo', 'New to herbal wellness? Begin your journey with our Velra Trial Box. Curates three of our bestselling signature packs for immediate glow and hair vitality.', 'Bundle', 199.00, 75, 'active')
ON CONFLICT (sku) DO NOTHING;

-- Seed inventory transactions for the initial stock
INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes)
SELECT id, 'purchase', stock_quantity, 'Initial stock seeding' FROM products
ON CONFLICT DO NOTHING;

-- Seed Mock Customers
INSERT INTO customers (name, email, phone, address, state) VALUES
('Aravind Swamy', 'aravind@gmail.com', '+91 9876543210', '12, First Cross Street, Adyar', 'Tamil Nadu'),
('Meera Krishnan', 'meera@yahoo.com', '+91 8765432109', '45, MG Road, Indiranagar', 'Karnataka'),
('Rohan Malhotra', 'rohan@outlook.com', '+91 7654321098', '78, Link Road, Bandra West', 'Maharashtra')
ON CONFLICT (email) DO NOTHING;

-- Seed Mock Orders (to populate dashboard metrics immediately)
-- We need to check customer IDs from the customer table, but for seeding we can do it via subqueries.
INSERT INTO orders (order_id, invoice_no, customer_id, subtotal, shipping, total, payment_method, payment_status, order_status, created_at)
VALUES
('VR100001', 'INV-2026-10001', (SELECT id FROM customers WHERE email='aravind@gmail.com'), 138.00, 40.00, 178.00, 'Cash on Delivery', 'Pending COD', 'Processing', CURRENT_DATE),
('VR100002', 'INV-2026-10002', (SELECT id FROM customers WHERE email='meera@yahoo.com'), 499.00, 0.00, 499.00, 'Razorpay', 'Paid', 'Delivered', CURRENT_DATE - INTERVAL '1 day'),
('VR100003', 'INV-2026-10003', (SELECT id FROM customers WHERE email='rohan@outlook.com'), 299.00, 40.00, 339.00, 'Razorpay', 'Paid', 'Shipped', CURRENT_DATE - INTERVAL '2 days'),
('VR100004', 'INV-2026-10004', (SELECT id FROM customers WHERE email='aravind@gmail.com'), 79.00, 40.00, 119.00, 'Cash on Delivery', 'Pending COD', 'Packed', CURRENT_DATE)
ON CONFLICT (order_id) DO NOTHING;

-- Seed Order Items
INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, weight, line_total)
VALUES
((SELECT id FROM orders WHERE order_id='VR100001'), (SELECT id FROM products WHERE sku='glow-face'), 'Velra Glow Face Pack', 2, 69.00, '25g', 138.00),
((SELECT id FROM orders WHERE order_id='VR100002'), (SELECT id FROM products WHERE sku='premium-box'), 'Velra Premium Box', 1, 499.00, 'Bundle', 499.00),
((SELECT id FROM orders WHERE order_id='VR100003'), (SELECT id FROM products WHERE sku='daily-care-box'), 'Velra Daily Care Box', 1, 299.00, 'Bundle', 299.00),
((SELECT id FROM orders WHERE order_id='VR100004'), (SELECT id FROM products WHERE sku='hair-care'), 'Velra Hair Care Pack', 1, 79.00, '25g', 79.00)
ON CONFLICT DO NOTHING;

-- Seed Payments
INSERT INTO payments (order_id, razorpay_order_id, razorpay_payment_id, amount, status, created_at)
VALUES
((SELECT id FROM orders WHERE order_id='VR100002'), 'pay_order_001', 'pay_001', 499.00, 'Paid', CURRENT_DATE - INTERVAL '1 day'),
((SELECT id FROM orders WHERE order_id='VR100003'), 'pay_order_002', 'pay_002', 339.00, 'Paid', CURRENT_DATE - INTERVAL '2 days')
ON CONFLICT DO NOTHING;

-- Seed contact messages
INSERT INTO contact_messages (name, email, phone, message) VALUES
('Jane Doe', 'jane@example.com', '+91 9999999999', 'I really love your Hair Care Pack! Can you please let me know if there are bulk discounts?')
ON CONFLICT DO NOTHING;
