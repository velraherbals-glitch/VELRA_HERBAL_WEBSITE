require('dotenv').config({ path: './.env' });
const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST, port: process.env.DB_PORT,
  database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
});
(async () => {
  // Check for any velratest_ rows
  const r1 = await pool.query(
    "SELECT id, email, password_hash IS NOT NULL AS has_pw FROM customers WHERE email LIKE 'velratest_%'"
  );
  console.log('velratest_ rows:', r1.rows.length);
  if (r1.rows.length) console.table(r1.rows);

  // Count total customers
  const r2 = await pool.query('SELECT COUNT(*) FROM customers');
  console.log('Total customers:', r2.rows[0].count);

  // Show all columns of existing user with password
  const r3 = await pool.query(
    "SELECT id, email, is_verified, password_hash IS NOT NULL AS has_pw FROM customers WHERE password_hash IS NOT NULL"
  );
  console.log('\nCustomers with password:');
  console.table(r3.rows);

  await pool.end();
})().catch(e => { console.error(e.message); pool.end(); });
