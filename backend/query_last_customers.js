require('dotenv').config({ path: './.env' });
const { Client } = require('pg');
(async () => {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  await client.connect();
  const res = await client.query('SELECT email, is_verified FROM customers ORDER BY created_at DESC LIMIT 5');
  console.log('DATABASE RESULT');
  console.table(res.rows);
  await client.end();
})();
