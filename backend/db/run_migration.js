const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function run() {
  console.log('⚡ Starting database schema migration...');
  const migrationPath = path.join(__dirname, 'migration.sql');
  
  if (!fs.existsSync(migrationPath)) {
    console.error(`❌ Migration file not found at: ${migrationPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(migrationPath, 'utf8');
  const client = await pool.connect();
  try {
    console.log('🔗 Connected to PostgreSQL. Applying SQL schema changes...');
    await client.query('BEGIN');
    
    // Execute migration SQL queries
    await client.query(sql);
    
    await client.query('COMMIT');
    console.log('✅ Migration applied successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed to apply:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
