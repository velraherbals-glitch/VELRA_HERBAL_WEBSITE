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
  const r = await pool.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'customers' ORDER BY ordinal_position"
  );
  console.log('\nCUSTOMERS TABLE COLUMNS:');
  console.table(r.rows);
  await pool.end();
})().catch(e => { console.error(e.message); pool.end(); });
