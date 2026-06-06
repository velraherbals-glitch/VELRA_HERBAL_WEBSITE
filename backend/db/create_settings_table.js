const { pool } = require('../config/db');

async function run() {
  console.log('⚡ Creating settings database table...');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create settings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS settings (
          key VARCHAR(100) PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Seed initial settings
    const defaultSettings = [
      ['company_name', 'Velra Herbals'],
      ['company_email', 'velraherbals@gmail.com'],
      ['company_phone', '+91 6382210927'],
      ['smtp_host', 'smtp.ethereal.email'],
      ['smtp_port', '587'],
      ['smtp_user', ''],
      ['smtp_pass', ''],
      ['smtp_from', 'noreply@velraherbal.com'],
      ['razorpay_key_id', 'rzp_test_your_key_id'],
      ['razorpay_key_secret', 'your_key_secret']
    ];

    for (const [key, val] of defaultSettings) {
      await client.query(`
        INSERT INTO settings (key, value)
        VALUES ($1, $2)
        ON CONFLICT (key) DO NOTHING;
      `, [key, val]);
    }

    await client.query('COMMIT');
    console.log('✅ Settings table created and seeded successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Failed to create settings table:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
