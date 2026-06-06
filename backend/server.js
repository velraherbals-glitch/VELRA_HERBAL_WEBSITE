const express = require('express');
require('dotenv').config();

const { cors, helmet, limiter } = require('./config/security');
const errorHandler = require('./src/middlewares/errorHandler');

// Import routes
const orderRoutes = require('./src/routes/api/v1/orderRoutes');
const productRoutes = require('./src/routes/api/v1/productRoutes');
const customerRoutes = require('./src/routes/api/v1/customerRoutes');
const contactRoutes = require('./src/routes/api/v1/contactRoutes');
const paymentRoutes = require('./src/routes/api/v1/paymentRoutes');
const adminRoutes = require('./src/routes/api/v1/adminRoutes');
const orderController = require('./src/controllers/orderController');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet);
app.use(cors);
app.use(limiter);

// Parse JSON Body & URL Encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check API with system diagnostics
const db = require('./config/db');
app.get('/api/health', async (req, res) => {
  const start = Date.now();
  let dbLatency = null;
  let dbHealthy = false;
  
  try {
    await db.query('SELECT 1');
    dbLatency = Date.now() - start;
    dbHealthy = true;
  } catch (err) {
    console.error('[Health Check] PostgreSQL ping failed:', err.message);
  }

  const uptime = process.uptime();
  const ram = process.memoryUsage();
  
  res.status(dbHealthy ? 200 : 500).json({
    status: dbHealthy ? 'success' : 'error',
    statusCode: dbHealthy ? 200 : 500,
    message: dbHealthy ? 'Velra Herbal Backend Server is healthy and running.' : 'Database connection error.',
    timestamp: new Date(),
    uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
    latency: {
      db: dbHealthy ? `${dbLatency}ms` : 'unreachable'
    },
    system: {
      memory_rss: `${(ram.rss / 1024 / 1024).toFixed(2)} MB`,
      memory_heap_total: `${(ram.heapTotal / 1024 / 1024).toFixed(2)} MB`,
      memory_heap_used: `${(ram.heapUsed / 1024 / 1024).toFixed(2)} MB`
    }
  });
});

// Public Settings Endpoint (exposes branding assets & active authentication toggles)
const settingsService = require('./src/services/settingsService');
app.get('/api/v1/settings', async (req, res, next) => {
  try {
    const settings = await settingsService.getSettings();
    res.status(200).json({
      status: 'success',
      statusCode: 200,
      data: {
        company_name: settings.company_name || 'Velra Herbal',
        company_email: settings.company_email || 'velraherbals@gmail.com',
        company_phone: settings.company_phone || '+91 6382210927',
        logo_url: settings.logo_url || 'velra-logo.png',
        favicon_url: settings.favicon_url || 'velra-logo.png',
        header_logo_url: settings.header_logo_url || 'velra-logo.png',
        footer_logo_url: settings.footer_logo_url || 'velra-logo.png',
        google_login_enabled: settings.google_login_enabled || 'false',
        google_client_id: settings.google_client_id || '',
        facebook_login_enabled: settings.facebook_login_enabled || 'false',
        facebook_app_id: settings.facebook_app_id || '',
        email_verification_enabled: settings.email_verification_enabled || 'true',
        instagram_icon_url: settings.instagram_icon_url || '',
        whatsapp_icon_url: settings.whatsapp_icon_url || '',
        facebook_icon_url: settings.facebook_icon_url || '',
      },
    });
  } catch (error) {
    next(error);
  }
});

// Versioned APIs mounting
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/admin', adminRoutes);

// Match both singular and plural payment paths for safety
app.use('/api/v1/payment', paymentRoutes);
app.use('/api/v1/payments', paymentRoutes);

// Invoice routing (GET /api/v1/invoices/:orderId)
app.get('/api/v1/invoices/:orderId', orderController.getInvoiceByOrderId);

// Favicon bypass
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Fallback route 404
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Central Error Handler
app.use(errorHandler);

// Prevent listening if imported during Jest testing
if (process.env.NODE_ENV !== 'test') {
  // Start daily database backup scheduler at 01:00 AM
  const { startBackupScheduler } = require('./src/utils/backup-scheduler');
  startBackupScheduler();

  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`🍀 VELRA HERBAL SERVER RUNNING IN [${process.env.NODE_ENV || 'development'}] MODE`);
    console.log(`🔗 API Endpoint: http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

module.exports = app;
