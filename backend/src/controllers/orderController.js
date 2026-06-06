const orderService = require('../services/orderService');

class OrderController {
  async createOrder(req, res, next) {
    try {
      const order = await orderService.createOrder(req.body);
      res.status(201).json({
        status: 'success',
        statusCode: 201,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req, res, next) {
    try {
      const order = await orderService.getOrderById(req.params.orderId);
      if (!order) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Order not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      const order = await orderService.updateOrderStatus(
        req.params.orderId,
        req.body.status,
        userId
      );
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteOrder(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      await orderService.deleteOrder(req.params.orderId, userId);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Order deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Invoice API
  async getInvoiceByOrderId(req, res, next) {
    try {
      const order = await orderService.getOrderById(req.params.orderId);
      if (!order) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Order not found for invoice',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          invoiceNo: order.invoice_no,
          orderId: order.order_id,
          date: order.created_at,
          paymentStatus: order.payment_status,
          paymentMethod: order.payment_method,
          orderStatus: order.order_status,
          customer: {
            name: order.customer_name,
            email: order.customer_email,
            phone: order.customer_phone,
            address: order.customer_address,
            state: order.customer_state,
          },
          items: order.items,
          subtotal: order.subtotal,
          shipping: order.shipping,
          total: order.total,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
