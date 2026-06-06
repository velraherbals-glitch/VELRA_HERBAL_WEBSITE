const fs = require('fs');
const path = require('path');
const adminService = require('../services/adminService');
const orderService = require('../services/orderService');
const productService = require('../services/productService');
const customerService = require('../services/customerService');
const inventoryService = require('../services/inventoryService');
const settingsService = require('../services/settingsService');
const emailService = require('../services/emailService');
const analyticsService = require('../services/analyticsService');
const forecastService = require('../services/forecastService');

function saveBase64Image(base64Data, filename) {
  if (!base64Data) return null;
  // Match format: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
  const matches = base64Data.match(/^data:image\/([a-zA-Z0-9+-\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 image data');
  }
  let ext = matches[1];
  if (ext.includes('x-icon') || ext.includes('vnd.microsoft.icon')) ext = 'ico';
  if (ext.includes('svg+xml')) ext = 'svg';
  if (ext === 'jpeg') ext = 'jpg';
  
  const dataBuffer = Buffer.from(matches[2], 'base64');
  
  const rootDir = process.cwd().endsWith('backend') ? path.join(process.cwd(), '..') : process.cwd();
  const targetDir = path.join(rootDir, 'assets');
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  const targetFilename = `${filename}.${ext}`;
  const targetPath = path.join(targetDir, targetFilename);
  fs.writeFileSync(targetPath, dataBuffer);
  return `assets/${targetFilename}`;
}

class AdminController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const data = await adminService.login(email, password);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Login successful',
        data,
      });
    } catch (error) {
      res.status(401).json({
        status: 'error',
        statusCode: 401,
        message: error.message || 'Invalid email or password',
      });
    }
  }

  async getDashboardMetrics(req, res, next) {
    try {
      const metrics = await adminService.getDashboardMetrics();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAdminOrders(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const offset = parseInt(req.query.offset) || 0;
      const orders = await orderService.getAllOrders(limit, offset);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: orders,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAdminRevenue(req, res, next) {
    try {
      const metrics = await adminService.getDashboardMetrics();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          revenueToday: metrics.revenueToday,
          revenueThisMonth: metrics.revenueThisMonth,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAdminProducts(req, res, next) {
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

  async getAdminCustomers(req, res, next) {
    try {
      const customers = await customerService.getAllCustomers();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: customers,
      });
    } catch (error) {
      next(error);
    }
  }

  async adjustInventory(req, res, next) {
    try {
      const userId = req.admin ? req.admin.id : null;
      const { productId, quantity, notes } = req.body;
      const updatedProduct = await inventoryService.adjustStock({
        productId,
        quantity,
        notes,
        userId,
      });
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Inventory adjusted successfully',
        data: updatedProduct,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInventoryHistory(req, res, next) {
    try {
      const history = await inventoryService.getHistoryByProduct(req.params.productId);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInventoryMovements(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const offset = parseInt(req.query.offset) || 0;
      const movements = await inventoryService.getAllMovements(limit, offset);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: movements,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSettings(req, res, next) {
    try {
      const settings = await settingsService.getSettings();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateSettings(req, res, next) {
    try {
      const settingsPayload = { ...req.body };
      
      // Handle base64 uploads
      const base64Mappings = {
        logo_base64: 'logo',
        favicon_base64: 'favicon',
        header_logo_base64: 'header_logo',
        footer_logo_base64: 'footer_logo',
        instagram_icon_base64: 'instagram_icon',
        whatsapp_icon_base64: 'whatsapp_icon',
        facebook_icon_base64: 'facebook_icon',
      };

      for (const [bodyKey, filename] of Object.entries(base64Mappings)) {
        if (settingsPayload[bodyKey]) {
          const urlKey = bodyKey.replace('_base64', '_url');
          try {
            const savedPath = saveBase64Image(settingsPayload[bodyKey], filename);
            if (savedPath) {
              settingsPayload[urlKey] = savedPath;
            }
          } catch (err) {
            console.error(`Error saving base64 for ${bodyKey}:`, err.message);
          }
          delete settingsPayload[bodyKey];
        }
      }

      const settings = await settingsService.updateSettings(settingsPayload);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Settings updated successfully',
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  async testSmtpConnection(req, res, next) {
    try {
      const result = await emailService.testConnection();
      res.status(result.success ? 200 : 400).json({
        status: result.success ? 'success' : 'error',
        statusCode: result.success ? 200 : 400,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── Business Intelligence Endpoints ──────────────────────────────────────

  async getFinancialAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getFinancialMetrics();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getProductAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getProductAnalytics();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerAnalytics(req, res, next) {
    try {
      const data = await analyticsService.getCustomerAnalytics();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getBusinessHealth(req, res, next) {
    try {
      const data = await analyticsService.getBusinessHealthScore();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getInventoryProjections(req, res, next) {
    try {
      const data = await forecastService.getInventoryProjections();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueForecast(req, res, next) {
    try {
      const data = await forecastService.generateRevenueForecast();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getDecisionRecommendations(req, res, next) {
    try {
      const data = await forecastService.getDecisionRecommendations();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerSegments(req, res, next) {
    try {
      const data = await analyticsService.getCustomerSegments();
      res.status(200).json({ status: 'success', statusCode: 200, data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
