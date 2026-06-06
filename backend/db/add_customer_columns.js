const { pool } = require('../config/db');

async function run() {
  console.log('⚡ Starting migration to add verification_token_expires and is_deleted to customers table...');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Add verification_token_expires column
    await client.query(`
      ALTER TABLE customers 
      ADD COLUMN IF NOT EXISTS verification_token_expires TIMESTAMP WITH TIME ZONE;
    `);
    
    // Add is_deleted column
    await client.query(`
      ALTER TABLE customers 
      ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
    `);
    
    await client.query('COMMIT');
    console.log('✅ Migration applied successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed to apply:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
