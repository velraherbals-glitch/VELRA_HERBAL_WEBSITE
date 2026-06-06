const db = require('../../config/db');

class ContactService {
  async saveMessage({ name, email, phone, message }) {
    const query = `
      INSERT INTO contact_messages (name, email, phone, message)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const values = [name, email, phone || null, message];
    const { rows } = await db.query(query, values);
    return rows[0];
  }

  async getAllMessages(limit = 100, offset = 0) {
    const query = `
      SELECT * FROM contact_messages
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const { rows } = await db.query(query, [limit, offset]);
    return rows;
  }
}

module.exports = new ContactService();
