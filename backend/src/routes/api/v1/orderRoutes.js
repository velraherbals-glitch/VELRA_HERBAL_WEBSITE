const express = require('express');
const router = express.Router();
const orderController = require('../../../controllers/orderController');
const validate = require('../../../middlewares/validate');
const { protect } = require('../../../middlewares/auth');
const { createOrderSchema, updateOrderStatusSchema } = require('../../../utils/validationSchemas');

// Public checkout order placement
router.post('/', validate(createOrderSchema), orderController.createOrder);

// Retrieve details for confirmation & invoice
router.get('/:orderId', orderController.getOrderById);

// Admin-only updates & deletions
router.put('/:orderId/status', protect, validate(updateOrderStatusSchema), orderController.updateOrderStatus);
router.delete('/:orderId', protect, orderController.deleteOrder);

module.exports = router;
