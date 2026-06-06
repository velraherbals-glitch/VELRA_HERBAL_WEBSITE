const express = require('express');
const router = express.Router();
const adminController = require('../../../controllers/adminController');
const validate = require('../../../middlewares/validate');
const { protect } = require('../../../middlewares/auth');
const { adminLoginSchema, adjustInventorySchema } = require('../../../utils/validationSchemas');

// Public admin login
router.post('/login', validate(adminLoginSchema), adminController.login);

// Protected admin resources
router.get('/dashboard', protect, adminController.getDashboardMetrics);
router.get('/orders', protect, adminController.getAdminOrders);
router.get('/revenue', protect, adminController.getAdminRevenue);
router.get('/products', protect, adminController.getAdminProducts);
router.get('/customers', protect, adminController.getAdminCustomers);

// Inventory routes
router.post('/inventory/adjust', protect, validate(adjustInventorySchema), adminController.adjustInventory);
router.get('/inventory/history/:productId', protect, adminController.getInventoryHistory);
router.get('/inventory/movements', protect, adminController.getInventoryMovements);

// Settings routes
router.get('/settings', protect, adminController.getSettings);
router.post('/settings', protect, adminController.updateSettings);
router.post('/settings/smtp-test', protect, adminController.testSmtpConnection);

// ─── Business Intelligence Routes ────────────────────────────────────────────
router.get('/bi/financial', protect, adminController.getFinancialAnalytics);
router.get('/bi/products', protect, adminController.getProductAnalytics);
router.get('/bi/customers', protect, adminController.getCustomerAnalytics);
router.get('/bi/health', protect, adminController.getBusinessHealth);
router.get('/bi/inventory-projections', protect, adminController.getInventoryProjections);
router.get('/bi/revenue-forecast', protect, adminController.getRevenueForecast);
router.get('/bi/recommendations', protect, adminController.getDecisionRecommendations);
router.get('/bi/customer-segments', protect, adminController.getCustomerSegments);

module.exports = router;
