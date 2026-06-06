const db = require('../../config/db');

class SettingsService {
  async getSettings() {
    const { rows } = await db.query('SELECT key, value FROM settings;');
    const config = {};
    rows.forEach(r => {
      config[r.key] = r.value;
    });
    return config;
  }

  async updateSettings(settings) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      for (const [key, value] of Object.entries(settings)) {
        const query = `
          INSERT INTO settings (key, value, updated_at)
          VALUES ($1, $2, CURRENT_TIMESTAMP)
          ON CONFLICT (key) DO UPDATE
          SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP;
        `;
        await client.query(query, [key, String(value)]);
      }
      await client.query('COMMIT');
      return await this.getSettings();
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = new SettingsService();
