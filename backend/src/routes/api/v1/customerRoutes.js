const express = require('express');
const router = express.Router();
const customerController = require('../../../controllers/customerController');
const customerAuthController = require('../../../controllers/customerAuthController');
const { protect, customerProtect } = require('../../../middlewares/auth');

// ── PUBLIC CUSTOMER AUTHENTICATION ───────────────────────────────────────────
router.post('/auth/register', customerAuthController.register);
router.get('/auth/verify-email/:token', customerAuthController.verifyEmail);
router.get('/auth/verify-email', customerAuthController.verifyEmail); // Handles query param verification link ?token=
router.post('/auth/login', customerAuthController.login);
router.post('/auth/google', customerAuthController.googleLogin);
router.post('/auth/facebook', customerAuthController.facebookLogin);
router.post('/auth/refresh', customerAuthController.refreshToken);
router.post('/auth/logout', customerAuthController.logout);
router.post('/auth/forgot-password', customerAuthController.forgotPassword);
router.post('/auth/reset-password', customerAuthController.resetPassword);

// ── CUSTOMER DASHBOARD & ADDRESS BOOK (PROTECTED) ─────────────────────────────
router.get('/profile', customerProtect, customerController.getProfile);
router.put('/profile', customerProtect, customerController.updateProfile);
router.put('/profile/password', customerProtect, customerController.changePassword);
router.get('/orders', customerProtect, customerController.getOrderHistory);
router.get('/addresses', customerProtect, customerController.getAddresses);
router.post('/addresses', customerProtect, customerController.createAddress);
router.put('/addresses/:id', customerProtect, customerController.updateAddress);
router.delete('/addresses/:id', customerProtect, customerController.deleteAddress);

// ── ADMIN RESOURCES (PROTECTED) ──────────────────────────────────────────────
router.get('/', protect, customerController.getAllCustomers);
router.get('/:id', protect, customerController.getCustomerById);
router.put('/:id/verify', protect, customerController.verifyCustomerManually);
router.put('/:id/unverify', protect, customerController.unverifyCustomerManually);
router.post('/:id/resend-verification', protect, customerController.resendVerificationEmailManually);
router.delete('/:id', protect, customerController.softDeleteCustomer);
router.put('/:id/restore', protect, customerController.restoreCustomer);

module.exports = router;
