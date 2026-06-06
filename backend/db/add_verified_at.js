const { pool } = require('../config/db');

async function run() {
  console.log('⚡ Starting migration to add verified_at to customers table...');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Add verified_at column
    await client.query(`
      ALTER TABLE customers 
      ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE;
    `);

    // Backfill verified_at for existing verified customers
    await client.query(`
      UPDATE customers 
      SET verified_at = created_at 
      WHERE is_verified = true AND verified_at IS NULL;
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
