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
        if (text.includes('orders')) {
          return Promise.resolve({ rows: [{ id: 10, total: 178.00, payment_status: 'Pending' }] });
        }
        if (text.includes('payments')) {
          return Promise.resolve({ rows: [{ id: 1, amount: 178.00, status: 'Paid' }] });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    }),
  };
  return {
    query: jest.fn().mockResolvedValue({ rows: [] }),
    pool: mPool,
  };
});

describe('Payment APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/payment/create-order', () => {
    it('should create a Razorpay order ID successfully', async () => {
      const response = await request(app)
        .post('/api/v1/payment/create-order')
        .send({
          orderId: 'VR123456',
          amount: 178.00,
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.id).toContain('rzp_order_');
    });
  });

  describe('POST /api/v1/payment/verify', () => {
    it('should verify payment successfully in mock mode', async () => {
      const verifyPayload = {
        orderId: 'VR123456',
        razorpayOrderId: 'rzp_order_mock_123456',
        razorpayPaymentId: 'pay_mock_123456',
        razorpaySignature: 'mock_signature',
      };

      const response = await request(app)
        .post('/api/v1/payment/verify')
        .send(verifyPayload);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.success).toBe(true);
    });
  });
});
