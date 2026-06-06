const fs = require('fs');
const path = require('path');
// Load environment variables from backend/.env
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function run() {
  console.log('⚡ Starting database BI & Customer Accounts schema migration...');
  const migrationPath = path.join(__dirname, 'bi_migration.sql');
  
  if (!fs.existsSync(migrationPath)) {
    console.error(`❌ Migration file not found at: ${migrationPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(migrationPath, 'utf8');
  const client = await pool.connect();
  try {
    console.log('🔗 Connected to PostgreSQL. Applying SQL schema extensions...');
    await client.query('BEGIN');
    
    // Execute migration SQL queries
    await client.query(sql);
    
    await client.query('COMMIT');
    console.log('✅ BI & Customer Accounts migration applied successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ BI Migration failed to apply:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
