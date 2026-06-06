const paymentService = require('../services/paymentService');

class PaymentController {
  async createRazorpayOrder(req, res, next) {
    try {
      const { orderId, amount } = req.body;
      const rzpOrder = await paymentService.createRazorpayOrder({ orderId, amount });
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: rzpOrder,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(req, res, next) {
    try {
      const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
      const verification = await paymentService.verifyPayment({
        orderId,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: verification,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();
