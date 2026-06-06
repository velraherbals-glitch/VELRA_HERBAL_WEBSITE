const db = require('../../config/db');
const customerService = require('./customerService');
const productService = require('./productService');
const inventoryService = require('./inventoryService');
const auditService = require('./auditService');
const emailService = require('./emailService');

class OrderService {
  async getOrderById(orderId) {
    const query = `
      SELECT o.*, 
             c.name as customer_name, c.email as customer_email, 
             c.phone as customer_phone, c.address as customer_address, c.state as customer_state
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE o.order_id = $1;
    `;
    const { rows } = await db.query(query, [orderId]);
    if (rows.length === 0) return null;

    const order = rows[0];
    
    // Fetch items
    const itemsQuery = `
      SELECT oi.*, p.sku
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1;
    `;
    const itemsRes = await db.query(itemsQuery, [order.id]);
    order.items = itemsRes.rows;

    return order;
  }

  async getAllOrders(limit = 100, offset = 0) {
    const query = `
      SELECT o.*, c.name as customer_name, c.email as customer_email
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const { rows } = await db.query(query, [limit, offset]);
    return rows;
  }

  async createOrder({ customer, items, subtotal, shipping, total, paymentMethod }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Create or retrieve customer
      const dbCustomer = await customerService.findOrCreateCustomer({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        state: customer.state,
      }, client);

      // 2. Generate unique Order ID (VRXXXXXX) & Invoice No (INV-2026-XXXXX)
      let orderIdExists = true;
      let orderId = '';
      while (orderIdExists) {
        orderId = 'VR' + Math.floor(100000 + Math.random() * 900000);
        const res = await client.query('SELECT id FROM orders WHERE order_id = $1', [orderId]);
        if (res.rows.length === 0) orderIdExists = false;
      }

      let invoiceNoExists = true;
      let invoiceNo = '';
      while (invoiceNoExists) {
        invoiceNo = 'INV-2026-' + Math.floor(10000 + Math.random() * 90000);
        const res = await client.query('SELECT id FROM orders WHERE invoice_no = $1', [invoiceNo]);
        if (res.rows.length === 0) invoiceNoExists = false;
      }

      // Determine statuses
      const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'Pending COD' : 'Pending';
      const orderStatus = 'Processing';

      // 3. Create Order
      const insertOrderQuery = `
        INSERT INTO orders (order_id, invoice_no, customer_id, subtotal, shipping, total, payment_method, payment_status, order_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
      `;
      const orderValues = [
        orderId,
        invoiceNo,
        dbCustomer.id,
        subtotal,
        shipping,
        total,
        paymentMethod,
        paymentStatus,
        orderStatus,
      ];
      const orderRes = await client.query(insertOrderQuery, orderValues);
      const newOrder = orderRes.rows[0];

      // 4. Create Order Items & Update Inventory
      for (const item of items) {
        // Resolve product in database by SKU (using the id/sku key)
        const productSku = item.id || item.sku;
        const dbProduct = await productService.getProductBySku(productSku);
        
        const productId = dbProduct ? dbProduct.id : null;
        const productName = item.name;
        const quantity = parseInt(item.quantity) || 1;
        const unitPrice = parseFloat(item.price);
        const weight = item.weight || '25g';
        const lineTotal = unitPrice * quantity;

        const insertItemQuery = `
          INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, weight, line_total)
          VALUES ($1, $2, $3, $4, $5, $6, $7);
        `;
        await client.query(insertItemQuery, [
          newOrder.id,
          productId,
          productName,
          quantity,
          unitPrice,
          weight,
          lineTotal,
        ]);

        // Update inventory if the product exists in our DB
        if (productId) {
          // Log a sale transaction (negative quantity for sale, trigger updates products stock)
          await inventoryService.createTransaction({
            productId: productId,
            transactionType: 'sale',
            quantity: -quantity,
            notes: `Sale from order ${orderId}`
          }, client);
        }
      }

      await client.query('COMMIT');
      
      // Return order with customer details
      const detailedOrder = await this.getOrderById(orderId);

      // Fire-and-forget: send order confirmation email (non-blocking)
      emailService.sendOrderConfirmation(detailedOrder).catch(err =>
        console.error('[OrderService] Email notification failed:', err.message)
      );

      return detailedOrder;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateOrderStatus(orderId, orderStatus, userId = null) {
    const allowedStatuses = ['Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];
    if (!allowedStatuses.includes(orderStatus)) {
      throw new Error(`Invalid order status. Allowed: ${allowedStatuses.join(', ')}`);
    }

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const checkQuery = 'SELECT id, order_status, payment_status FROM orders WHERE order_id = $1;';
      const checkRes = await client.query(checkQuery, [orderId]);
      if (checkRes.rows.length === 0) {
        throw new Error('Order not found');
      }

      const order = checkRes.rows[0];
      const previousStatus = order.order_status;

      // Update Order Status
      const updateQuery = `
        UPDATE orders
        SET order_status = $1
        WHERE order_id = $2
        RETURNING *;
      `;
      const { rows } = await client.query(updateQuery, [orderStatus, orderId]);
      const updatedOrder = rows[0];

      // Handle Cancelled or Returned orders (put items back in stock)
      if ((orderStatus === 'Cancelled' || orderStatus === 'Returned') && previousStatus !== 'Cancelled' && previousStatus !== 'Returned') {
        // Fetch order items to refund stock
        const itemsRes = await client.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [order.id]);
        for (const item of itemsRes.rows) {
          if (item.product_id) {
            await inventoryService.createTransaction({
              productId: item.product_id,
              transactionType: 'return',
              quantity: item.quantity,
              notes: `Order ${orderId} marked as ${orderStatus}`
            }, client);
          }
        }
      }

      // Log the admin action
      await auditService.logAction({
        userId,
        action: `Updated order status for ${orderId} from ${previousStatus} to ${orderStatus}`,
        entityType: 'orders',
        entityId: order.id
      });

      await client.query('COMMIT');

      // Send invoice email when order is delivered
      if (orderStatus === 'Delivered') {
        const deliveredOrder = await this.getOrderById(orderId);
        emailService.sendInvoice(deliveredOrder).catch(err =>
          console.error('[OrderService] Invoice email failed:', err.message)
        );
      }

      return updatedOrder;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteOrder(orderId, userId = null) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const checkRes = await client.query('SELECT id FROM orders WHERE order_id = $1', [orderId]);
      if (checkRes.rows.length === 0) {
        throw new Error('Order not found');
      }
      
      const order = checkRes.rows[0];

      await client.query('DELETE FROM orders WHERE order_id = $1', [orderId]);

      // Log admin action
      await auditService.logAction({
        userId,
        action: `Deleted order ${orderId}`,
        entityType: 'orders',
        entityId: order.id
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

module.exports = new OrderService();
