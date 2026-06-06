const db = require('../../config/db');
const auditService = require('./auditService');
const inventoryService = require('./inventoryService');

class ProductService {
  async getAllProducts() {
    const { rows } = await db.query('SELECT * FROM products ORDER BY id ASC;');
    return rows;
  }

  async getProductById(id) {
    const { rows } = await db.query('SELECT * FROM products WHERE id = $1;', [id]);
    return rows[0];
  }

  async getProductBySku(sku) {
    const { rows } = await db.query('SELECT * FROM products WHERE sku = $1;', [sku]);
    return rows[0];
  }

  async createProduct({ sku, name, category, description, weight, price, stockQuantity, status }, userId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      
      const insertQuery = `
        INSERT INTO products (sku, name, category, description, weight, price, stock_quantity, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
      `;
      const values = [
        sku,
        name,
        category,
        description || null,
        weight || '25g',
        price,
        0, // Set to 0 initially, will be updated via inventory transaction
        status || 'active'
      ];
      
      const { rows } = await client.query(insertQuery, values);
      const product = rows[0];

      // If initial stock is provided, log it through inventory transaction
      if (stockQuantity && stockQuantity > 0) {
        await inventoryService.createTransaction({
          productId: product.id,
          transactionType: 'purchase',
          quantity: stockQuantity,
          notes: 'Initial stock on product creation'
        }, client);
        
        // Refresh product stock count
        const refresh = await client.query('SELECT * FROM products WHERE id = $1', [product.id]);
        product.stock_quantity = refresh.rows[0].stock_quantity;
        product.status = refresh.rows[0].status;
      }

      // Log the admin action
      await auditService.logAction({
        userId,
        action: `Created product: ${name} (SKU: ${sku})`,
        entityType: 'products',
        entityId: product.id
      });

      await client.query('COMMIT');
      return product;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateProduct(id, updateData, userId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Check if product exists
      const existingProduct = await client.query('SELECT * FROM products WHERE id = $1', [id]);
      if (existingProduct.rows.length === 0) {
        throw new Error('Product not found');
      }

      const p = existingProduct.rows[0];
      const name = updateData.name !== undefined ? updateData.name : p.name;
      const category = updateData.category !== undefined ? updateData.category : p.category;
      const description = updateData.description !== undefined ? updateData.description : p.description;
      const weight = updateData.weight !== undefined ? updateData.weight : p.weight;
      const price = updateData.price !== undefined ? updateData.price : p.price;
      const status = updateData.status !== undefined ? updateData.status : p.status;
      
      const updateQuery = `
        UPDATE products
        SET name = $1, category = $2, description = $3, weight = $4, price = $5, status = $6
        WHERE id = $7
        RETURNING *;
      `;
      const values = [name, category, description, weight, price, status, id];
      const { rows } = await client.query(updateQuery, values);
      const product = rows[0];

      // Handle stock adjustment if stockQuantity is passed directly
      if (updateData.stockQuantity !== undefined) {
        const stockDiff = updateData.stockQuantity - p.stock_quantity;
        if (stockDiff !== 0) {
          await inventoryService.createTransaction({
            productId: product.id,
            transactionType: 'adjustment',
            quantity: stockDiff,
            notes: `Manual adjustment to match value ${updateData.stockQuantity}`
          }, client);
          
          // Re-fetch product to get the absolute correct updated stock
          const refresh = await client.query('SELECT * FROM products WHERE id = $1', [id]);
          product.stock_quantity = refresh.rows[0].stock_quantity;
          product.status = refresh.rows[0].status;
        }
      }

      // Log the admin action
      await auditService.logAction({
        userId,
        action: `Updated product properties for: ${product.name}`,
        entityType: 'products',
        entityId: id
      });

      await client.query('COMMIT');
      return product;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteProduct(id, userId) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const check = await client.query('SELECT name FROM products WHERE id = $1', [id]);
      if (check.rows.length === 0) {
        throw new Error('Product not found');
      }

      await client.query('DELETE FROM products WHERE id = $1', [id]);

      // Log the admin action
      await auditService.logAction({
        userId,
        action: `Deleted product: ${check.rows[0].name} (ID: ${id})`,
        entityType: 'products',
        entityId: id
      });

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = new ProductService();
