const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'velra_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'root123',
  max: 20, // max number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
// Test connection on startup
pool.connect()
  .then(client => {
    console.log('✅ PostgreSQL Connected Successfully');
    client.release();
  })
  .catch(err => {
    console.error('❌ PostgreSQL Connection Failed');
    console.error(err.message);
  });
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle PostgreSQL client:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
