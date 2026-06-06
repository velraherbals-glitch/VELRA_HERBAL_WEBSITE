const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../config/db');
require('dotenv').config();

class AdminService {
  async login(email, password) {
    const query = 'SELECT * FROM admins WHERE email = $1;';
    const { rows } = await db.query(query, [email]);
    
    if (rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const admin = rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    };
  }

  async getDashboardMetrics() {
    // 1. Orders Today
    const ordersTodayQuery = `
      SELECT COUNT(*) FROM orders 
      WHERE created_at >= CURRENT_DATE;
    `;
    const ordersTodayRes = await db.query(ordersTodayQuery);
    const ordersToday = parseInt(ordersTodayRes.rows[0].count) || 0;

    // 2. Revenue Today (Total paid or COD orders today)
    const revenueTodayQuery = `
      SELECT COALESCE(SUM(total), 0) as total FROM orders 
      WHERE created_at >= CURRENT_DATE 
        AND payment_status != 'Failed' 
        AND order_status != 'Cancelled';
    `;
    const revenueTodayRes = await db.query(revenueTodayQuery);
    const revenueToday = parseFloat(revenueTodayRes.rows[0].total) || 0;

    // 3. Revenue This Month
    const revenueThisMonthQuery = `
      SELECT COALESCE(SUM(total), 0) as total FROM orders 
      WHERE created_at >= date_trunc('month', CURRENT_DATE) 
        AND payment_status != 'Failed' 
        AND order_status != 'Cancelled';
    `;
    const revenueThisMonthRes = await db.query(revenueThisMonthQuery);
    const revenueThisMonth = parseFloat(revenueThisMonthRes.rows[0].total) || 0;

    // 4. Pending Orders (status Processing, Packed, Shipped)
    const pendingOrdersQuery = `
      SELECT COUNT(*) FROM orders 
      WHERE order_status IN ('Processing', 'Packed', 'Shipped');
    `;
    const pendingOrdersRes = await db.query(pendingOrdersQuery);
    const pendingOrders = parseInt(pendingOrdersRes.rows[0].count) || 0;

    // 5. Processing Orders
    const processingOrdersQuery = `
      SELECT COUNT(*) FROM orders 
      WHERE order_status = 'Processing';
    `;
    const processingOrdersRes = await db.query(processingOrdersQuery);
    const processingOrders = parseInt(processingOrdersRes.rows[0].count) || 0;

    // 6. Delivered Orders
    const deliveredOrdersQuery = `
      SELECT COUNT(*) FROM orders 
      WHERE order_status = 'Delivered';
    `;
    const deliveredOrdersRes = await db.query(deliveredOrdersQuery);
    const deliveredOrders = parseInt(deliveredOrdersRes.rows[0].count) || 0;

    // 7. Top Selling Products
    const topProductsQuery = `
      SELECT oi.product_name, SUM(oi.quantity) as total_sold, SUM(oi.line_total) as total_revenue
      FROM order_items oi
      GROUP BY oi.product_name
      ORDER BY total_sold DESC
      LIMIT 5;
    `;
    const topProductsRes = await db.query(topProductsQuery);
    const topSellingProducts = topProductsRes.rows.map(r => ({
      product_name: r.product_name,
      total_sold: parseInt(r.total_sold),
      total_revenue: parseFloat(r.total_revenue)
    }));

    // 8. Top Customers
    const topCustomersQuery = `
      SELECT c.name, c.email, COUNT(o.id) as total_orders, SUM(o.total) as total_spent
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      GROUP BY c.id, c.name, c.email
      ORDER BY total_spent DESC
      LIMIT 5;
    `;
    const topCustomersRes = await db.query(topCustomersQuery);
    const topCustomers = topCustomersRes.rows.map(r => ({
      name: r.name,
      email: r.email,
      total_orders: parseInt(r.total_orders),
      total_spent: parseFloat(r.total_spent)
    }));

    // 9. Low Stock Products
    const lowStockQuery = `
      SELECT id, name, sku, stock_quantity, status
      FROM products
      WHERE stock_quantity <= 15
      ORDER BY stock_quantity ASC;
    `;
    const lowStockRes = await db.query(lowStockQuery);
    const lowStockProducts = lowStockRes.rows.map(r => ({
      id: r.id,
      name: r.name,
      sku: r.sku,
      stock_quantity: r.stock_quantity,
      status: r.status
    }));

    // 10. Customer metrics for Phase 8
    const totalCustomersRes = await db.query("SELECT COUNT(*) FROM customers WHERE is_deleted = false");
    const totalCustomers = parseInt(totalCustomersRes.rows[0].count) || 0;

    const verifiedCustomersRes = await db.query("SELECT COUNT(*) FROM customers WHERE is_verified = true AND is_deleted = false");
    const verifiedCustomers = parseInt(verifiedCustomersRes.rows[0].count) || 0;

    const unverifiedCustomersRes = await db.query("SELECT COUNT(*) FROM customers WHERE is_verified = false AND is_deleted = false");
    const unverifiedCustomers = parseInt(unverifiedCustomersRes.rows[0].count) || 0;

    const deletedCustomersRes = await db.query("SELECT COUNT(*) FROM customers WHERE is_deleted = true");
    const deletedCustomers = parseInt(deletedCustomersRes.rows[0].count) || 0;

    const newCustomersThisMonthRes = await db.query(`
      SELECT COUNT(*) FROM customers 
      WHERE created_at >= date_trunc('month', CURRENT_DATE) AND is_deleted = false
    `);
    const newCustomersThisMonth = parseInt(newCustomersThisMonthRes.rows[0].count) || 0;

    return {
      ordersToday,
      revenueToday,
      revenueThisMonth,
      pendingOrders,
      processingOrders,
      deliveredOrders,
      topSellingProducts,
      topCustomers,
      lowStockProducts,
      customerStats: {
        totalCustomers,
        verifiedCustomers,
        unverifiedCustomers,
        deletedCustomers,
        newCustomersThisMonth
      }
    };
  }
}

module.exports = new AdminService();
