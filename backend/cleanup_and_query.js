require('dotenv').config({ path: './.env' });
const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
(async () => {
  // Delete test user if exists
  const del = await pool.query(
    "DELETE FROM customers WHERE email = 'velratest_auth@example.com' RETURNING email"
  );
  console.log('DELETED:', del.rows.length ? del.rows[0].email : 'nothing to delete');

  // Show last 10
  const r = await pool.query(
    "SELECT email, is_verified, password_hash IS NOT NULL AS has_password FROM customers ORDER BY created_at DESC LIMIT 10"
  );
  console.log('\nDATABASE RESULT (last 10):');
  console.table(r.rows);
  await pool.end();
})().catch(e => { console.error(e.message); pool.end(); });
