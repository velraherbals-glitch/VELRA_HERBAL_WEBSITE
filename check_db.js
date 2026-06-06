const { Client } = require('pg');
require('dotenv').config({ path: './backend/.env' });

async function check() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'velra_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  try {
    await client.connect();
    console.log('Successfully connected to PostgreSQL database!');

    // Get table sizes
    const tables = ['customers', 'products', 'orders', 'order_items', 'payments', 'inventory_transactions', 'contact_messages'];
    for (const table of tables) {
      try {
        const res = await client.query(`SELECT COUNT(*) FROM ${table}`);
        console.log(`Table '${table}': ${res.rows[0].count} rows`);
      } catch (err) {
        console.log(`Table '${table}': Error: ${err.message}`);
      }
    }

    // Print products
    console.log('\n--- PRODUCTS LIST ---');
    const productsRes = await client.query('SELECT id, sku, name, price, stock_quantity, status FROM products ORDER BY id ASC');
    console.table(productsRes.rows);

    // Print recent orders
    console.log('\n--- RECENT ORDERS (Last 5) ---');
    const ordersRes = await client.query('SELECT id, order_id, invoice_no, total, payment_method, payment_status, order_status, created_at FROM orders ORDER BY created_at DESC LIMIT 5');
    console.table(ordersRes.rows);
  } catch (err) {
    console.error('Database connection failed:', err);
  } finally {
    await client.end();
  }
}

check();
