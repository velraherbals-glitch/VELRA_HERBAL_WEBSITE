const express = require('express');
const router = express.Router();
const paymentController = require('../../../controllers/paymentController');
const validate = require('../../../middlewares/validate');
const { createPaymentSchema, verifyPaymentSchema } = require('../../../utils/validationSchemas');

// Razorpay checkout triggers
router.post('/create-order', validate(createPaymentSchema), paymentController.createRazorpayOrder);
router.post('/verify', validate(verifyPaymentSchema), paymentController.verifyPayment);

module.exports = router;
