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
        if (text.includes('customers')) {
          return Promise.resolve({ rows: [{ id: 1, name: 'John Doe', email: 'john@example.com' }] });
        }
        if (text.includes('orders')) {
          // If it's a check for existence of order_id or invoice_no, return empty to avoid infinite loops
          if (text.includes('WHERE order_id = $1') || text.includes('WHERE invoice_no = $1')) {
            return Promise.resolve({ rows: [] });
          }
          return Promise.resolve({ rows: [{ id: 10, order_id: 'VR999999', invoice_no: 'INV-2026-99999', subtotal: 100, shipping: 40, total: 140, payment_method: 'Cash on Delivery', payment_status: 'Pending COD', order_status: 'Processing', created_at: new Date() }] });
        }
        return Promise.resolve({ rows: [] });
      }),
      release: jest.fn(),
    }),
  };
  return {
    query: jest.fn().mockImplementation((text, values) => {
      if (text.includes('orders')) {
        if (text.includes('WHERE o.order_id = $1')) {
          return Promise.resolve({ rows: [{ id: 10, order_id: 'VR123456', invoice_no: 'INV-2026-12345', customer_id: 1, subtotal: 138.00, shipping: 40.00, total: 178.00, payment_method: 'Cash on Delivery', payment_status: 'Pending COD', order_status: 'Processing', created_at: new Date() }] });
        }
        return Promise.resolve({ rows: [] });
      }
      return Promise.resolve({ rows: [] });
    }),
    pool: mPool,
  };
});

describe('Order APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/orders', () => {
    it('should place a COD order and return detailed order object', async () => {
      const orderPayload = {
        customer: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+91 9876543210',
          address: '123 Main Street',
          state: 'Tamil Nadu'
        },
        items: [
          {
            id: 'glow-face',
            name: 'Velra Glow Face Pack',
            quantity: 2,
            price: 69.00,
            weight: '25g',
            isCombo: false
          }
        ],
        subtotal: 138.00,
        shipping: 40.00,
        total: 178.00,
        paymentMethod: 'Cash on Delivery'
      };

      db.query.mockImplementation((text, values) => {
        if (text.includes('orders')) {
          return Promise.resolve({
            rows: [{
              id: 10,
              order_id: 'VR123456',
              invoice_no: 'INV-2026-12345',
              customer_id: 1,
              subtotal: 138.00,
              shipping: 40.00,
              total: 178.00,
              payment_method: 'Cash on Delivery',
              payment_status: 'Pending COD',
              order_status: 'Processing',
              created_at: new Date(),
              customer_name: 'John Doe',
              customer_email: 'john@example.com',
              customer_phone: '+91 9876543210',
              customer_address: '123 Main Street',
              customer_state: 'Tamil Nadu'
            }]
          });
        }
        if (text.includes('order_items')) {
          return Promise.resolve({
            rows: [{
              id: 1,
              order_id: 10,
              product_id: 2,
              product_name: 'Velra Glow Face Pack',
              quantity: 2,
              unit_price: 69.00,
              weight: '25g',
              line_total: 138.00
            }]
          });
        }
        return Promise.resolve({ rows: [] });
      });

      const response = await request(app)
        .post('/api/v1/orders')
        .send(orderPayload);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.order_id).toBeDefined();
      expect(response.body.data.payment_method).toBe('Cash on Delivery');
    });

    it('should fail with validation error for empty items', async () => {
      const response = await request(app)
        .post('/api/v1/orders')
        .send({
          customer: {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+91 9876543210',
            address: '123 Main Street',
            state: 'Tamil Nadu'
          },
          items: [],
          subtotal: 0,
          shipping: 40,
          total: 40,
          paymentMethod: 'Cash on Delivery'
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/orders/:orderId', () => {
    it('should fetch order details by orderId', async () => {
      db.query.mockImplementation((text, values) => {
        if (text.includes('orders')) {
          return Promise.resolve({
            rows: [{
              id: 10,
              order_id: 'VR123456',
              invoice_no: 'INV-2026-12345',
              customer_id: 1,
              subtotal: 138.00,
              shipping: 40.00,
              total: 178.00,
              payment_method: 'Cash on Delivery',
              payment_status: 'Pending COD',
              order_status: 'Processing',
              created_at: new Date(),
              customer_name: 'John Doe',
              customer_email: 'john@example.com',
              customer_phone: '+91 9876543210',
              customer_address: '123 Main Street',
              customer_state: 'Tamil Nadu'
            }]
          });
        }
        if (text.includes('order_items')) {
          return Promise.resolve({
            rows: [{
              id: 1,
              order_id: 10,
              product_id: 2,
              product_name: 'Velra Glow Face Pack',
              quantity: 2,
              unit_price: 69.00,
              weight: '25g',
              line_total: 138.00
            }]
          });
        }
        return Promise.resolve({ rows: [] });
      });

      const response = await request(app).get('/api/v1/orders/VR123456');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.order_id).toBe('VR123456');
      expect(response.body.data.items).toHaveLength(1);
    });

    it('should return 404 for non-existent orderId', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const response = await request(app).get('/api/v1/orders/VR000000');

      expect(response.status).toBe(404);
    });
  });
});
