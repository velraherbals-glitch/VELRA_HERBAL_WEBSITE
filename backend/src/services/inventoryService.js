const db = require('../../config/db');
const auditService = require('./auditService');

class InventoryService {
  /**
   * Logs an inventory transaction.
   * Note: The database trigger `trg_update_stock` will automatically update products.stock_quantity.
   */
  async createTransaction({ productId, transactionType, quantity, notes, createdBy = 'system' }, client = null) {
    const queryExecutor = client || db;
    const query = `
      INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, created_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [productId, transactionType, quantity, notes, createdBy];
    const { rows } = await queryExecutor.query(query, values);
    return rows[0];
  }

  async getHistoryByProduct(productId) {
    const query = `
      SELECT * FROM inventory_transactions
      WHERE product_id = $1
      ORDER BY created_at DESC;
    `;
    const { rows } = await db.query(query, [productId]);
    return rows;
  }

  async getAllMovements(limit = 100, offset = 0) {
    const query = `
      SELECT t.*, p.name as product_name, p.sku as product_sku
      FROM inventory_transactions t
      LEFT JOIN products p ON t.product_id = p.id
      ORDER BY t.created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const { rows } = await db.query(query, [limit, offset]);
    return rows;
  }

  async adjustStock({ productId, quantity, notes, userId }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      
      const adminIdentity = userId ? `admin:${userId}` : 'system';
      
      // Log the inventory transaction (trigger will update products table)
      const txn = await this.createTransaction({
        productId,
        transactionType: 'adjustment',
        quantity,
        notes: notes || 'Admin manual stock adjustment',
        createdBy: adminIdentity
      }, client);

      // Log the admin action
      await auditService.logAction({
        userId,
        action: `Manual stock adjustment: ${quantity > 0 ? '+' : ''}${quantity} (New Stock: ${txn.new_stock})`,
        entityType: 'products',
        entityId: productId
      });

      await client.query('COMMIT');
      
      // Fetch updated product
      const productRes = await client.query('SELECT * FROM products WHERE id = $1', [productId]);
      return productRes.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = new InventoryService();
