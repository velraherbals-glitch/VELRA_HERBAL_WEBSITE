const db = require('../../config/db');

class AnalyticsService {
  async recordDailyStats(date, ordersCount, revenue, visitors) {
    try {
      const query = `
        INSERT INTO analytics_daily (date, total_orders, total_revenue, total_visitors)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (date) DO UPDATE
        SET total_orders = EXCLUDED.total_orders,
            total_revenue = EXCLUDED.total_revenue,
            total_visitors = EXCLUDED.total_visitors
        RETURNING *;
      `;
      const { rows } = await db.query(query, [date, ordersCount, revenue, visitors]);
      return rows[0];
    } catch (error) {
      console.error('Failed to record daily analytics stats:', error);
      return null;
    }
  }

  async getFinancialMetrics() {
    // Paid or Pending COD orders (excluding Cancelled/Failed)
    const revQuery = `
      SELECT 
        COALESCE(SUM(CASE WHEN created_at >= CURRENT_DATE THEN total END), 0) as rev_today,
        COALESCE(SUM(CASE WHEN created_at >= date_trunc('week', CURRENT_DATE) THEN total END), 0) as rev_weekly,
        COALESCE(SUM(CASE WHEN created_at >= date_trunc('month', CURRENT_DATE) THEN total END), 0) as rev_monthly,
        COALESCE(SUM(CASE WHEN created_at >= date_trunc('quarter', CURRENT_DATE) THEN total END), 0) as rev_quarterly,
        COALESCE(SUM(CASE WHEN created_at >= date_trunc('year', CURRENT_DATE) THEN total END), 0) as rev_annual,
        COALESCE(SUM(total), 0) as rev_lifetime,
        COUNT(id) as total_orders
      FROM orders
      WHERE payment_status != 'Failed' AND order_status != 'Cancelled';
    `;
    const revRes = await db.query(revQuery);
    const metrics = revRes.rows[0];

    // Compute Cost of Goods Sold (COGS)
    // COGS = sum of (item quantity * product cost_price)
    // Fallback to 40% of item unit price if product cost_price is 0 or product deleted
    const cogsQuery = `
      SELECT 
        COALESCE(SUM(oi.quantity * COALESCE(NULLIF(p.cost_price, 0.00), oi.unit_price * 0.40)), 0) as cogs_lifetime,
        COALESCE(SUM(CASE WHEN o.created_at >= date_trunc('month', CURRENT_DATE) THEN oi.quantity * COALESCE(NULLIF(p.cost_price, 0.00), oi.unit_price * 0.40) END), 0) as cogs_monthly
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.payment_status != 'Failed' AND o.order_status != 'Cancelled';
    `;
    const cogsRes = await db.query(cogsQuery);
    const cogs = cogsRes.rows[0];

    const revenueMonthly = parseFloat(metrics.rev_monthly);
    const cogsMonthly = parseFloat(cogs.cogs_monthly);
    const grossProfitMonthly = Math.max(0, revenueMonthly - cogsMonthly);
    const profitMarginMonthly = revenueMonthly > 0 ? (grossProfitMonthly / revenueMonthly) * 100 : 0;

    const revenueLifetime = parseFloat(metrics.rev_lifetime);
    const cogsLifetime = parseFloat(cogs.cogs_lifetime);
    const grossProfitLifetime = Math.max(0, revenueLifetime - cogsLifetime);
    const profitMarginLifetime = revenueLifetime > 0 ? (grossProfitLifetime / revenueLifetime) * 100 : 0;

    // Deduct estimated fixed costs (e.g., shipping, host packaging = ₹40 per order) to estimate net profit
    const totalOrdersCount = parseInt(metrics.total_orders) || 0;
    const estOperatingCosts = totalOrdersCount * 40; 
    const netProfitLifetime = Math.max(0, grossProfitLifetime - estOperatingCosts);

    return {
      revenue: {
        today: parseFloat(metrics.rev_today),
        weekly: parseFloat(metrics.rev_weekly),
        monthly: revenueMonthly,
        quarterly: parseFloat(metrics.rev_quarterly),
        annual: parseFloat(metrics.rev_annual),
        lifetime: revenueLifetime
      },
      profitability: {
        cogsMonthly,
        cogsLifetime,
        grossProfitMonthly,
        grossProfitLifetime,
        profitMarginMonthly,
        profitMarginLifetime,
        netProfitLifetime
      }
    };
  }

  async getProductAnalytics() {
    const productsRes = await db.query('SELECT id, name, sku, price, cost_price, stock_quantity, inventory_status FROM products');
    const products = productsRes.rows;

    // Fetch product sales quantity in last 30 days
    const salesRes = await db.query(`
      SELECT oi.product_id, SUM(oi.quantity) as qty_sold, COUNT(DISTINCT o.id) as orders_count
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= NOW() - INTERVAL '30 days'
        AND o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      GROUP BY oi.product_id;
    `);

    const salesMap = {};
    salesRes.rows.forEach(r => {
      salesMap[r.product_id] = {
        qty: parseInt(r.qty_sold) || 0,
        orders: parseInt(r.orders_count) || 0
      };
    });

    const analyzed = products.map(p => {
      const sales = salesMap[p.id] || { qty: 0, orders: 0 };
      const velocity = parseFloat((sales.qty / 30.0).toFixed(2));
      const margin = p.price > 0 ? parseFloat((((p.price - p.cost_price) / p.price) * 100).toFixed(1)) : 0;

      let speedClass = 'Dead Stock';
      if (velocity > 1.5) {
        speedClass = 'Fast Mover';
      } else if (velocity > 0) {
        speedClass = 'Slow Mover';
      }

      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        price: parseFloat(p.price),
        cost_price: parseFloat(p.cost_price),
        stock: p.stock_quantity,
        status: p.inventory_status,
        sales_30d: sales.qty,
        velocity_daily: velocity,
        margin_percent: margin,
        classification: speedClass
      };
    });

    // Sort by sales to identify bestsellers
    const sorted = [...analyzed].sort((a, b) => b.sales_30d - a.sales_30d);
    
    // Categorize
    const bestSellers = sorted.slice(0, 3).filter(x => x.sales_30d > 0);
    const fastMovers = analyzed.filter(x => x.classification === 'Fast Mover');
    const slowMovers = analyzed.filter(x => x.classification === 'Slow Mover');
    const deadStock = analyzed.filter(x => x.classification === 'Dead Stock');

    // Category profitability
    const catProfitRes = await db.query(`
      SELECT 
        p.category, 
        SUM(oi.line_total) as revenue,
        SUM(oi.quantity * COALESCE(NULLIF(p.cost_price, 0.00), oi.unit_price * 0.40)) as cogs
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      JOIN products p ON oi.product_id = p.id
      WHERE o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      GROUP BY p.category;
    `);

    const categories = catProfitRes.rows.map(r => {
      const rev = parseFloat(r.revenue) || 0;
      const cogs = parseFloat(r.cogs) || 0;
      const profit = Math.max(0, rev - cogs);
      return {
        category: r.category,
        revenue: rev,
        profit: profit,
        margin: rev > 0 ? parseFloat(((profit / rev) * 100).toFixed(1)) : 0
      };
    });

    return {
      all: analyzed,
      bestSellers,
      fastMovers,
      slowMovers,
      deadStock,
      categories
    };
  }

  async getCustomerAnalytics() {
    // Calculate AOV, LTV
    const customerStatsQuery = `
      SELECT 
        COUNT(DISTINCT customer_id) as total_customers,
        COUNT(id) as total_orders,
        COALESCE(SUM(total), 0) as total_revenue
      FROM orders
      WHERE payment_status != 'Failed' AND order_status != 'Cancelled';
    `;
    const statsRes = await db.query(customerStatsQuery);
    const stats = statsRes.rows[0];

    const uniqueCustomers = parseInt(stats.total_customers) || 0;
    const totalOrders = parseInt(stats.total_orders) || 0;
    const totalRevenue = parseFloat(stats.total_revenue) || 0;

    const aov = totalOrders > 0 ? parseFloat((totalRevenue / totalOrders).toFixed(2)) : 0;
    const purchaseFrequency = uniqueCustomers > 0 ? parseFloat((totalOrders / uniqueCustomers).toFixed(2)) : 0;
    const ltv = parseFloat((aov * purchaseFrequency).toFixed(2));

    // Repeat Purchase Rate
    const repeatQuery = `
      WITH order_counts AS (
        SELECT customer_id, COUNT(id) as ords
        FROM orders
        WHERE payment_status != 'Failed' AND order_status != 'Cancelled'
        GROUP BY customer_id
      )
      SELECT 
        COUNT(CASE WHEN ords > 1 THEN 1 END) as repeat_customers,
        COUNT(*) as purchasing_customers
      FROM order_counts;
    `;
    const repeatRes = await db.query(repeatQuery);
    const repeatData = repeatRes.rows[0];
    const repeatCustomers = parseInt(repeatData.repeat_customers) || 0;
    const purchasingCustomers = parseInt(repeatData.purchasing_customers) || 0;
    const repeatPurchaseRate = purchasingCustomers > 0 ? parseFloat(((repeatCustomers / purchasingCustomers) * 100).toFixed(1)) : 0;

    // Cohorts: VIP, Dormant, Active, Churn Risk
    const vipRes = await db.query(`
      SELECT c.id, c.name, c.email, SUM(o.total) as spend
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      GROUP BY c.id, c.name, c.email
      HAVING SUM(o.total) >= 1000
      ORDER BY spend DESC;
    `);
    const vips = vipRes.rows.map(r => ({ id: r.id, name: r.name, email: r.email, lifetime_spent: parseFloat(r.spend) }));

    const dormantRes = await db.query(`
      SELECT c.id, c.name, c.email, MAX(o.created_at) as last_order
      FROM customers c
      JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id, c.name, c.email
      HAVING MAX(o.created_at) < NOW() - INTERVAL '60 days';
    `);
    const dormant = dormantRes.rows.map(r => ({ id: r.id, name: r.name, email: r.email, last_order_date: r.last_order }));

    const churnRes = await db.query(`
      WITH customer_orders AS (
        SELECT customer_id, COUNT(id) as ord_count, MAX(created_at) as last_order
        FROM orders
        WHERE payment_status != 'Failed' AND order_status != 'Cancelled'
        GROUP BY customer_id
      )
      SELECT c.id, c.name, c.email, co.ord_count, co.last_order
      FROM customers c
      JOIN customer_orders co ON co.customer_id = c.id
      WHERE co.ord_count > 1 AND co.last_order BETWEEN NOW() - INTERVAL '60 days' AND NOW() - INTERVAL '30 days';
    `);
    const churnRisk = churnRes.rows.map(r => ({ id: r.id, name: r.name, email: r.email, last_order_date: r.last_order }));

    return {
      aov,
      ltv,
      purchaseFrequency,
      repeatPurchaseRate,
      vips,
      dormant,
      churnRisk,
      total_active_customers: purchasingCustomers
    };
  }

  async getBusinessHealthScore() {
    const finances = await this.getFinancialMetrics();
    const products = await this.getProductAnalytics();
    const customers = await this.getCustomerAnalytics();

    // 1. Margin Score (out of 100)
    const margin = finances.profitability.profitMarginMonthly;
    let marginScore = 40;
    if (margin > 50) marginScore = 100;
    else if (margin > 40) marginScore = 80;
    else if (margin > 30) marginScore = 60;

    // 2. Stock Health Score (percentage of products not low/critical/out of stock)
    const totalProducts = products.all.length;
    const healthyProducts = products.all.filter(p => p.status === 'In Stock').length;
    const stockRatio = totalProducts > 0 ? (healthyProducts / totalProducts) * 100 : 100;
    const stockScore = stockRatio;

    // 3. Customer Retention Score (linked to Repeat Purchase Rate)
    const repeatRate = customers.repeatPurchaseRate;
    let retentionScore = 40;
    if (repeatRate > 30) retentionScore = 100;
    else if (repeatRate > 20) retentionScore = 85;
    else if (repeatRate > 10) retentionScore = 65;

    // 4. Refund/Cancellation Rate
    const cancelRes = await db.query(`
      SELECT 
        COUNT(CASE WHEN order_status = 'Cancelled' THEN 1 END) as cancelled_count,
        COUNT(*) as total_count
      FROM orders;
    `);
    const cancels = cancelRes.rows[0];
    const totalOrdersCount = parseInt(cancels.total_count) || 0;
    const cancelledOrdersCount = parseInt(cancels.cancelled_count) || 0;
    const cancelRate = totalOrdersCount > 0 ? (cancelledOrdersCount / totalOrdersCount) * 100 : 0;
    let refundScore = 100;
    if (cancelRate > 20) refundScore = 30;
    else if (cancelRate > 10) refundScore = 60;
    else if (cancelRate > 5) refundScore = 80;

    // Weighted health index
    const totalScore = Math.round((marginScore * 0.3) + (stockScore * 0.3) + (retentionScore * 0.25) + (refundScore * 0.15));

    let status = 'Critical';
    if (totalScore >= 90) status = 'Excellent';
    else if (totalScore >= 70) status = 'Good';
    else if (totalScore >= 50) status = 'Warning';

    return {
      score: totalScore,
      status,
      components: {
        margin_percent: parseFloat(margin.toFixed(1)),
        stock_health_percent: parseFloat(stockRatio.toFixed(1)),
        retention_rate_percent: repeatRate,
        cancellation_rate_percent: parseFloat(cancelRate.toFixed(1))
      }
    };
  }

  async getTopProducts(limit = 5) {
    const query = `
      SELECT oi.product_id, oi.product_name, SUM(oi.quantity) as sales_count, SUM(oi.line_total) as revenue_generated
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.payment_status != 'Failed' AND o.order_status != 'Cancelled'
      GROUP BY oi.product_id, oi.product_name
      ORDER BY sales_count DESC
      LIMIT $1;
    `;
    try {
      const { rows } = await db.query(query, [limit]);
      return rows;
    } catch (error) {
      console.error('Failed to get top products metrics:', error);
      return [];
    }
  }

  async getCustomerSegments() {
    // Generate cohorts dynamically based on PostgreSQL spend patterns
    const query = `
      SELECT 
        CASE 
          WHEN spend >= 1500 THEN 'Platinum VIP'
          WHEN spend >= 800 THEN 'Gold Customer'
          WHEN spend >= 300 THEN 'Regular Buyer'
          ELSE 'Trial User'
        END as segment_name,
        COUNT(*) as customer_count,
        SUM(spend) as total_segment_spent
      FROM (
        SELECT customer_id, SUM(total) as spend
        FROM orders
        WHERE payment_status != 'Failed' AND order_status != 'Cancelled'
        GROUP BY customer_id
      ) spends
      GROUP BY segment_name
      ORDER BY total_segment_spent DESC;
    `;
    try {
      const { rows } = await db.query(query);
      return rows;
    } catch (error) {
      console.error('Failed to get customer segments:', error);
      return [];
    }
  }
}

module.exports = new AnalyticsService();
