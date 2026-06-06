const request = require('supertest');
const app = require('../server');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// Mock pg query and pool
jest.mock('../config/db', () => {
  return {
    query: jest.fn().mockImplementation((text, values) => {
      // Revenue query — identified by rev_today column alias
      if (text.includes('rev_today')) {
        return Promise.resolve({
          rows: [{
            rev_today: 150.00,
            rev_weekly: 500.00,
            rev_monthly: 2500.00,
            rev_quarterly: 7500.00,
            rev_annual: 25000.00,
            rev_lifetime: 50000.00,
            total_orders: 120
          }]
        });
      }
      // COGS query — identified by cogs_lifetime column alias
      if (text.includes('cogs_lifetime')) {
        return Promise.resolve({
          rows: [{
            cogs_lifetime: 20000.00,
            cogs_monthly: 1000.00
          }]
        });
      }
      // Product analytics queries
      if (text.includes('inventory_status FROM products')) {
        return Promise.resolve({
          rows: [
            { id: 1, name: 'Velra Glow Face Pack', sku: 'glow-face', price: 69.00, cost_price: 27.60, stock_quantity: 150, inventory_status: 'In Stock' }
          ]
        });
      }
      return Promise.resolve({ rows: [] });
    }),
    pool: {
      connect: jest.fn().mockReturnValue({
        query: jest.fn().mockResolvedValue({ rows: [] }),
        release: jest.fn()
      })
    }
  };
});

describe('Business Intelligence APIs', () => {
  let adminToken;
  
  beforeAll(() => {
    // Generate valid admin JWT token
    adminToken = jwt.sign(
      { id: 1, name: 'Velra Admin', role: 'admin', type: 'admin' },
      process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/admin/bi/financial', () => {
    it('should calculate revenue and profitability indexes correctly', async () => {
      const response = await request(app)
        .get('/api/v1/admin/bi/financial')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.revenue.monthly).toBe(2500.00);
      expect(response.body.data.profitability.cogsMonthly).toBe(1000.00);
      expect(response.body.data.profitability.grossProfitMonthly).toBe(1500.00);
      expect(response.body.data.profitability.profitMarginMonthly).toBe(60);
    });

    it('should block unauthorized requests', async () => {
      const response = await request(app).get('/api/v1/admin/bi/financial');
      expect(response.status).toBe(401);
    });
  });
});
