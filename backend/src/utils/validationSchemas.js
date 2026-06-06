const Joi = require('joi');

const customerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  phone: Joi.string().trim().min(8).max(20).required(),
  address: Joi.string().trim().min(5).required(),
  state: Joi.string().trim().min(2).max(50).required(),
});

const orderItemSchema = Joi.object({
  id: Joi.string().trim().required(), // product SKU/ID
  name: Joi.string().trim().required(),
  quantity: Joi.number().integer().min(1).required(),
  price: Joi.number().positive().required(),
  weight: Joi.string().trim().allow(null, ''),
  isCombo: Joi.boolean().default(false),
});

const createOrderSchema = Joi.object({
  customer: customerSchema.required(),
  items: Joi.array().items(orderItemSchema).min(1).required(),
  subtotal: Joi.number().min(0).required(),
  shipping: Joi.number().min(0).required(),
  total: Joi.number().min(0).required(),
  paymentMethod: Joi.string().trim().valid('Cash on Delivery', 'Razorpay').required(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().trim().valid('Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returned').required(),
});

const createProductSchema = Joi.object({
  sku: Joi.string().trim().min(2).max(50).required(),
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().trim().valid('face', 'hair', 'combo').required(),
  description: Joi.string().trim().allow(null, ''),
  weight: Joi.string().trim().default('25g'),
  price: Joi.number().positive().required(),
  stockQuantity: Joi.number().integer().min(0).default(0),
  status: Joi.string().trim().valid('active', 'inactive', 'out_of_stock').default('active'),
});

const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  category: Joi.string().trim().valid('face', 'hair', 'combo'),
  description: Joi.string().trim().allow(null, ''),
  weight: Joi.string().trim(),
  price: Joi.number().positive(),
  stockQuantity: Joi.number().integer().min(0),
  status: Joi.string().trim().valid('active', 'inactive', 'out_of_stock'),
});

const contactMessageSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  phone: Joi.string().trim().allow(null, ''),
  message: Joi.string().trim().min(10).required(),
});

const adminLoginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().trim().required(),
});

const createPaymentSchema = Joi.object({
  orderId: Joi.string().trim().required(),
  amount: Joi.number().positive().required(),
});

const verifyPaymentSchema = Joi.object({
  orderId: Joi.string().trim().required(),
  razorpayOrderId: Joi.string().trim().required(),
  razorpayPaymentId: Joi.string().trim().required(),
  razorpaySignature: Joi.string().trim().required(),
});

const adjustInventorySchema = Joi.object({
  productId: Joi.number().integer().required(),
  quantity: Joi.number().integer().required(),
  notes: Joi.string().trim().allow(null, ''),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  createProductSchema,
  updateProductSchema,
  contactMessageSchema,
  adminLoginSchema,
  createPaymentSchema,
  verifyPaymentSchema,
  adjustInventorySchema,
};
