const db = require('../../config/db');

class CustomerService {
  async getAllCustomers({ search, filter, sort } = {}) {
    let query = `
      SELECT 
        c.id, c.name, c.email, c.phone, c.address, c.state, c.is_verified, c.is_deleted, c.created_at, c.last_login_at,
        COUNT(o.id) as total_orders,
        COALESCE(SUM(o.total), 0) as total_spend
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id AND o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
    `;
    
    const conditions = [];
    const params = [];
    
    // Filters
    if (filter === 'Deleted') {
      conditions.push('c.is_deleted = true');
    } else if (filter === 'Verified') {
      conditions.push('c.is_verified = true AND c.is_deleted = false');
    } else if (filter === 'Unverified') {
      conditions.push('c.is_verified = false AND c.is_deleted = false');
    } else if (filter === 'Active') {
      conditions.push('c.is_deleted = false');
    } else if (filter === 'All') {
      // No is_deleted constraint, show both
    } else {
      // Default filter: Active (non-deleted)
      conditions.push('c.is_deleted = false');
    }
    
    // Search
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(c.name ILIKE $${params.length} OR c.email ILIKE $${params.length} OR c.phone ILIKE $${params.length})`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' GROUP BY c.id';
    
    // Sorting
    if (sort === 'Oldest') {
      query += ' ORDER BY c.created_at ASC';
    } else if (sort === 'Highest Revenue') {
      query += ' ORDER BY total_spend DESC, c.created_at DESC';
    } else if (sort === 'Most Orders') {
      query += ' ORDER BY total_orders DESC, c.created_at DESC';
    } else {
      // Default / Newest
      query += ' ORDER BY c.created_at DESC';
    }
    
    const { rows } = await db.query(query, params);
    return rows;
  }

  async getCustomerById(id) {
    const query = `
      SELECT 
        c.id, c.name, c.email, c.phone, c.address, c.state, c.is_verified, c.is_deleted, c.created_at, c.last_login_at,
        COUNT(o.id) as total_orders,
        COALESCE(SUM(o.total), 0) as total_spend
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id AND o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      WHERE c.id = $1
      GROUP BY c.id;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }

  async getCustomerByEmail(email) {
    const { rows } = await db.query('SELECT * FROM customers WHERE email = $1 AND is_deleted = false;', [email]);
    return rows[0];
  }

  async updateCustomerProfile(id, { name, phone, address, state }) {
    const query = `
      UPDATE customers
      SET name = $1, phone = $2, address = $3, state = $4
      WHERE id = $5
      RETURNING id, name, email, phone, address, state, is_verified, created_at;
    `;
    const { rows } = await db.query(query, [name, phone, address, state, id]);
    return rows[0];
  }

  async getCustomerOrderHistory(customerId) {
    const emailRes = await db.query('SELECT email FROM customers WHERE id = $1', [customerId]);
    if (emailRes.rows.length === 0) return [];
    const email = emailRes.rows[0].email;

    const query = `
      SELECT o.*
      FROM orders o
      WHERE o.customer_id = $1 OR o.id IN (
        SELECT orders.id FROM orders JOIN customers ON orders.customer_id = customers.id WHERE customers.email = $2
      )
      ORDER BY o.created_at DESC;
    `;
    const { rows } = await db.query(query, [customerId, email]);
    
    for (const order of rows) {
      const itemsRes = await db.query(
        `SELECT oi.*, p.sku FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1`,
        [order.id]
      );
      order.items = itemsRes.rows;
    }
    return rows;
  }

  async getCustomerAddresses(customerId) {
    const query = `
      SELECT * FROM customer_addresses
      WHERE customer_id = $1
      ORDER BY is_default DESC, created_at DESC;
    `;
    const { rows } = await db.query(query, [customerId]);
    return rows;
  }

  async createCustomerAddress(customerId, { name, phone, addressLine, city, state, postalCode, isDefault }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      if (isDefault) {
        await client.query('UPDATE customer_addresses SET is_default = false WHERE customer_id = $1', [customerId]);
      }

      const countRes = await client.query('SELECT COUNT(*) FROM customer_addresses WHERE customer_id = $1', [customerId]);
      const hasAddresses = parseInt(countRes.rows[0].count) > 0;
      const finalIsDefault = !hasAddresses ? true : (isDefault || false);

      const query = `
        INSERT INTO customer_addresses (customer_id, name, phone, address_line, city, state, postal_code, is_default)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
      `;
      const { rows } = await client.query(query, [
        customerId,
        name,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        finalIsDefault
      ]);

      await client.query('COMMIT');
      return rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async updateCustomerAddress(customerId, addressId, { name, phone, addressLine, city, state, postalCode, isDefault }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const checkRes = await client.query('SELECT id FROM customer_addresses WHERE id = $1 AND customer_id = $2', [addressId, customerId]);
      if (checkRes.rows.length === 0) {
        throw new Error('Address not found or unauthorized');
      }

      if (isDefault) {
        await client.query('UPDATE customer_addresses SET is_default = false WHERE customer_id = $1', [customerId]);
      }

      const query = `
        UPDATE customer_addresses
        SET name = $1, phone = $2, address_line = $3, city = $4, state = $5, postal_code = $6, is_default = $7
        WHERE id = $8 AND customer_id = $9
        RETURNING *;
      `;
      const { rows } = await client.query(query, [
        name,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        isDefault || false,
        addressId,
        customerId
      ]);

      await client.query('COMMIT');
      return rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteCustomerAddress(customerId, addressId) {
    const checkRes = await db.query('SELECT is_default FROM customer_addresses WHERE id = $1 AND customer_id = $2', [addressId, customerId]);
    if (checkRes.rows.length === 0) {
      throw new Error('Address not found or unauthorized');
    }

    const wasDefault = checkRes.rows[0].is_default;

    await db.query('DELETE FROM customer_addresses WHERE id = $1 AND customer_id = $2', [addressId, customerId]);

    if (wasDefault) {
      const nextAddress = await db.query(
        'SELECT id FROM customer_addresses WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 1',
        [customerId]
      );
      if (nextAddress.rows.length > 0) {
        await db.query('UPDATE customer_addresses SET is_default = true WHERE id = $1', [nextAddress.rows[0].id]);
      }
    }

    return true;
  }

  async findOrCreateCustomer({ name, email, phone, address, state }, client = null) {
    const queryExecutor = client || db;

    const findQuery = 'SELECT * FROM customers WHERE email = $1 AND is_deleted = false;';
    const findRes = await queryExecutor.query(findQuery, [email]);

    if (findRes.rows.length > 0) {
      const customer = findRes.rows[0];
      const updatedName = name || customer.name;
      const updatedPhone = phone || customer.phone;
      const updatedAddress = address || customer.address;
      const updatedState = state || customer.state;

      const updateQuery = `
        UPDATE customers
        SET name = $1, phone = $2, address = $3, state = $4
        WHERE id = $5
        RETURNING *;
      `;
      const updateRes = await queryExecutor.query(updateQuery, [
        updatedName,
        updatedPhone,
        updatedAddress,
        updatedState,
        customer.id,
      ]);
      return updateRes.rows[0];
    }

    const insertQuery = `
      INSERT INTO customers (name, email, phone, address, state)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const insertRes = await queryExecutor.query(insertQuery, [
      name,
      email,
      phone || null,
      address || null,
      state || null,
    ]);
    return insertRes.rows[0];
  }

  // --- MANUAL / ADMIN ACTIONS ---

  async verifyCustomerManually(id) {
    const query = `
      UPDATE customers
      SET is_verified = true, verification_token = null, verification_token_expires = null, verified_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, is_verified;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }

  async unverifyCustomerManually(id) {
    const query = `
      UPDATE customers
      SET is_verified = false, verified_at = null
      WHERE id = $1
      RETURNING id, name, email, is_verified;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }

  async resendVerificationEmail(id) {
    const customer = await this.getCustomerById(id);
    if (!customer) throw new Error('Customer not found');

    const crypto = require('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await db.query(
      'UPDATE customers SET verification_token = $1, verification_token_expires = $2 WHERE id = $3',
      [token, expires, id]
    );

    const emailService = require('./emailService');
    customer.verification_token = token;
    return await emailService.sendVerificationEmail(customer);
  }

  async softDeleteCustomer(id) {
    const query = `
      UPDATE customers
      SET is_deleted = true
      WHERE id = $1
      RETURNING id, name, email, is_deleted;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }

  async restoreCustomer(id) {
    const query = `
      UPDATE customers
      SET is_deleted = false
      WHERE id = $1
      RETURNING id, name, email, is_deleted;
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0];
  }

  async changeCustomerPassword(id, currentPassword, newPassword) {
    const bcrypt = require('bcrypt');
    const { rows } = await db.query('SELECT password_hash FROM customers WHERE id = $1', [id]);
    if (rows.length === 0) throw new Error('Customer not found');

    const passwordHash = rows[0].password_hash;
    if (!passwordHash) {
      // Social login accounts don't have password_hash. Let them set one directly.
      const newHash = await bcrypt.hash(newPassword, 10);
      await db.query('UPDATE customers SET password_hash = $1 WHERE id = $2', [newHash, id]);
      return true;
    }

    const isMatch = await bcrypt.compare(currentPassword, passwordHash);
    if (!isMatch) throw new Error('Incorrect current password');

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE customers SET password_hash = $1 WHERE id = $2', [newHash, id]);
    return true;
  }
}

module.exports = new CustomerService();
