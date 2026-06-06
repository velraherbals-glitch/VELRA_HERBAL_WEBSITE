const request = require('supertest');
const app = require('../server');
const db = require('../config/db');

// Mock pg query and pool
jest.mock('../config/db', () => {
  const mPool = {
    connect: jest.fn().mockReturnValue({
      query: jest.fn().mockImplementation((text, values) => {
        if (text.includes('BEGIN') || text.includes('COMMIT') || text.includes('ROLLBACK')) {
          return Promise.resolve();
        }
        if (text.includes('products')) {
          return Promise.resolve({ rows: [{ id: 1, sku: 'glow-face', name: 'Velra Glow Face Pack', price: 69.00, stock_quantity: 150 }] });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    }),
  };
  return {
    query: jest.fn().mockResolvedValue({
      rows: [
        { id: 1, sku: 'glow-face', name: 'Velra Glow Face Pack', price: 69.00, stock_quantity: 150, status: 'active', category: 'face' },
        { id: 2, sku: 'hair-care', name: 'Velra Hair Care Pack', price: 79.00, stock_quantity: 120, status: 'active', category: 'hair' }
      ]
    }),
    pool: mPool,
  };
});

describe('Product APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/products', () => {
    it('should retrieve a list of all products in catalog', async () => {
      const response = await request(app).get('/api/v1/products');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].sku).toBe('glow-face');
    });
  });

  describe('GET /api/v1/products/:id', () => {
    it('should retrieve detailed specs for a single product', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 1, sku: 'glow-face', name: 'Velra Glow Face Pack', price: 69.00, stock_quantity: 150, status: 'active', category: 'face' }]
      });

      const response = await request(app).get('/api/v1/products/1');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.sku).toBe('glow-face');
    });
  });
});
