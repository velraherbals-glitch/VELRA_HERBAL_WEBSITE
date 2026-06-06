const db = require('../../config/db');

class AuditService {
  async logAction({ userId, action, entityType, entityId }) {
    try {
      const query = `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;
      const values = [userId || null, action, entityType, entityId || null];
      const { rows } = await db.query(query, values);
      return rows[0];
    } catch (error) {
      console.error('Failed to write audit log:', error);
      // We don't throw error to prevent blocking main transactions if logging fails
      return null;
    }
  }

  async getLogs(limit = 100, offset = 0) {
    const query = `
      SELECT al.*, a.name as admin_name, a.email as admin_email 
      FROM audit_logs al
      LEFT JOIN admins a ON al.user_id = a.id
      ORDER BY al.created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const { rows } = await db.query(query, [limit, offset]);
    return rows;
  }
}

module.exports = new AuditService();
