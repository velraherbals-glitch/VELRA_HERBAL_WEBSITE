const crypto = require('crypto');
const db = require('../../config/db');
const razorpay = require('../../config/razorpay');
const auditService = require('./auditService');
require('dotenv').config();

class PaymentService {
  async createRazorpayOrder({ orderId, amount }) {
    // Amount in Razorpay is in paise (INR 1 = 100 paise)
    const amountInPaise = Math.round(amount * 100);

    // If Razorpay SDK is not initialized, mock it
    if (!razorpay) {
      console.warn('Razorpay SDK not initialized. Returning mock Razorpay Order.');
      return {
        id: `rzp_order_mock_${Math.floor(100000 + Math.random() * 900000)}`,
        entity: 'order',
        amount: amountInPaise,
        currency: 'INR',
        receipt: orderId,
        status: 'created',
      };
    }

    try {
      const options = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: orderId,
      };
      const rzpOrder = await razorpay.orders.create(options);
      return rzpOrder;
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      throw error;
    }
  }

  async verifyPayment({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Fetch order by order_id
      const orderQuery = 'SELECT id, total, payment_status FROM orders WHERE order_id = $1;';
      const orderRes = await client.query(orderQuery, [orderId]);
      if (orderRes.rows.length === 0) {
        throw new Error('Order not found');
      }
      const order = orderRes.rows[0];

      let isSignatureValid = false;

      // Handle signature verification
      if (!razorpay || razorpayOrderId.startsWith('rzp_order_mock_')) {
        // If mock mode is active, allow any signature
        console.warn('Mock mode active: bypassing signature verification.');
        isSignatureValid = true;
      } else {
        const text = razorpayOrderId + '|' + razorpayPaymentId;
        const generatedSignature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(text)
          .digest('hex');
        
        isSignatureValid = generatedSignature === razorpaySignature;
      }

      if (!isSignatureValid) {
        throw new Error('Invalid Razorpay signature. Verification failed.');
      }

      // Update Order Payment Status
      const updateOrderQuery = `
        UPDATE orders
        SET payment_status = 'Paid'
        WHERE id = $1
        RETURNING *;
      `;
      await client.query(updateOrderQuery, [order.id]);

      // Record in Payments table
      const insertPaymentQuery = `
        INSERT INTO payments (order_id, razorpay_order_id, razorpay_payment_id, amount, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
      `;
      const paymentValues = [
        order.id,
        razorpayOrderId,
        razorpayPaymentId,
        order.total,
        'Paid',
      ];
      const paymentRes = await client.query(insertPaymentQuery, paymentValues);

      // Log audit trail
      await auditService.logAction({
        userId: null, // Done by guest user checkout
        action: `Payment verification successful for order ${orderId} (Payment ID: ${razorpayPaymentId})`,
        entityType: 'payments',
        entityId: paymentRes.rows[0].id,
      });

      await client.query('COMMIT');
      return { success: true, orderId, paymentId: razorpayPaymentId };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Payment verification failed:', error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async getRazorpayConfig() {
    const settingsService = require('./settingsService');
    const settings = await settingsService.getSettings();
    return {
      keyId: settings.razorpay_key_id || process.env.RAZORPAY_KEY_ID || null,
    };
  }
}

module.exports = new PaymentService();
