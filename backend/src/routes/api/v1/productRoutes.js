const express = require('express');
const router = express.Router();
const productController = require('../../../controllers/productController');
const validate = require('../../../middlewares/validate');
const { protect } = require('../../../middlewares/auth');
const { createProductSchema, updateProductSchema } = require('../../../utils/validationSchemas');

// Public catalog viewing
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin-only catalog modifications
router.post('/', protect, validate(createProductSchema), productController.createProduct);
router.put('/:id', protect, validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);

module.exports = router;
