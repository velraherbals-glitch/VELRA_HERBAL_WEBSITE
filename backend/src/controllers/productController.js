const productService = require('../services/productService');

class ProductController {
  async getAllProducts(req, res, next) {
    try {
      const products = await productService.getAllProducts();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Product not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  async createProduct(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      const product = await productService.createProduct(req.body, userId);
      res.status(201).json({
        status: 'success',
        statusCode: 201,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProduct(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      const product = await productService.updateProduct(
        req.params.id,
        req.body,
        userId
      );
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProduct(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      await productService.deleteProduct(req.params.id, userId);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();
