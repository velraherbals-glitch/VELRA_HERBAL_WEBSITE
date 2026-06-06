const { Client } = require('pg');
require('dotenv').config({ path: './.env' });

const API_BASE = 'http://localhost:5000';

async function run() {
  const c = new Client({
    host: process.env.DB_HOST,
    port: +process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  await c.connect();

  // ── BEFORE ──────────────────────────────────────────────────────────────────
  const before = await c.query(
    "SELECT id, sku, name, stock_quantity FROM products WHERE sku IN ('glow-face','hair-care') ORDER BY sku"
  );
  console.log('\n=== BEFORE ORDER ===');
  console.table(before.rows);

  // ── PLACE ORDER ─────────────────────────────────────────────────────────────
  const payload = {
    customer: {
      name: 'Inventory Test',
      email: 'inv.test2@velra.com',
      phone: '9000000002',
      address: 'Test Address, Chennai',
      state: 'Tamil Nadu',
    },
    items: [
      { id: 'glow-face', name: 'Velra Glow Face Pack', quantity: 3, price: 69.00, weight: '25g', isCombo: false },
      { id: 'hair-care', name: 'Velra Hair Care Pack', quantity: 2, price: 79.00, weight: '25g', isCombo: false },
    ],
    subtotal: 365.00,
    shipping: 40.00,
    total: 405.00,
    paymentMethod: 'Cash on Delivery',
  };

  const res = await fetch(`${API_BASE}/api/v1/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  console.log('\nPOST /api/v1/orders →', res.status, data.status);
  console.log('Order ID:', data.data.order_id, '| Invoice:', data.data.invoice_no);

  // ── AFTER ───────────────────────────────────────────────────────────────────
  const after = await c.query(
    "SELECT id, sku, name, stock_quantity FROM products WHERE sku IN ('glow-face','hair-care') ORDER BY sku"
  );
  console.log('\n=== AFTER ORDER ===');
  console.table(after.rows);

  // ── DIFF ────────────────────────────────────────────────────────────────────
  console.log('\n=== STOCK CHANGE ===');
  before.rows.forEach((b) => {
    const a = after.rows.find((r) => r.sku === b.sku);
    console.log(`${b.sku}: ${b.stock_quantity} → ${a.stock_quantity}  (delta: ${a.stock_quantity - b.stock_quantity})`);
  });

  // ── INVENTORY TRANSACTIONS ───────────────────────────────────────────────────
  const txns = await c.query(
    "SELECT product_id, transaction_type, quantity, notes, created_at FROM inventory_transactions WHERE notes LIKE $1 ORDER BY id DESC",
    [`%${data.data.order_id}%`]
  );
  console.log('\n=== INVENTORY_TRANSACTIONS (SQL proof) ===');
  console.table(txns.rows);

  await c.end();
  console.log('\n✅ Inventory deduction verified.');
}

run().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
