const express = require('express');
const router = express.Router();
const contactController = require('../../../controllers/contactController');
const validate = require('../../../middlewares/validate');
const { protect } = require('../../../middlewares/auth');
const { contactMessageSchema } = require('../../../utils/validationSchemas');

// Public contact submission
router.post('/', validate(contactMessageSchema), contactController.submitContactMessage);

// Admin-only inquiries listing
router.get('/', protect, contactController.getAllMessages);

module.exports = router;
