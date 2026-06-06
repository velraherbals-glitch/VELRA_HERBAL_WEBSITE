const request = require('supertest');
const app = require('../server');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// Mock pg query and pool
jest.mock('../config/db', () => {
  const mPool = {
    connect: jest.fn().mockReturnValue({
      query: jest.fn().mockImplementation((text, values) => {
        if (text.includes('BEGIN') || text.includes('COMMIT') || text.includes('ROLLBACK')) {
          return Promise.resolve();
        }
        if (text.includes('customers')) {
          return Promise.resolve({ rows: [{ id: 1, name: 'Rahul Sharma', email: 'rahul@example.com', password_hash: '$2b$10$xyz', is_verified: true }] });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    }),
  };
  return {
    query: jest.fn().mockImplementation((text, values) => {
      if (text.includes('customers')) {
        return Promise.resolve({
          rows: [{ id: 1, name: 'Rahul Sharma', email: 'rahul@example.com', password_hash: '$2b$10$xyz', is_verified: true }]
        });
      }
      return Promise.resolve({ rows: [] });
    }),
    pool: mPool,
  };
});

describe('Customer Auth & Profile APIs', () => {
  let customerToken;
  
  beforeAll(() => {
    // Generate valid test JWT token
    customerToken = jwt.sign(
      { id: 1, name: 'Rahul Sharma', email: 'rahul@example.com', type: 'customer' },
      process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/customers/profile', () => {
    it('should retrieve customer profile successfully if authenticated', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210', address: 'Chennai', state: 'Tamil Nadu' }]
      });

      const response = await request(app)
        .get('/api/v1/customers/profile')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.email).toBe('rahul@example.com');
      expect(response.body.data.name).toBe('Rahul Sharma');
    });

    it('should reject profile retrieval if unauthorized', async () => {
      const response = await request(app).get('/api/v1/customers/profile');
      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/v1/customers/profile', () => {
    it('should update customer profile successfully if authenticated', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Rahul S.', email: 'rahul@example.com', phone: '9876543210', address: 'Chennai', state: 'Tamil Nadu' }]
      });

      const response = await request(app)
        .put('/api/v1/customers/profile')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Rahul S.',
          phone: '9876543210',
          address: 'Chennai',
          state: 'Tamil Nadu'
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.name).toBe('Rahul S.');
    });
  });
});
