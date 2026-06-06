# Velra Herbal - REST API Documentation

All request payloads must be encoded as `application/json`. Versioning prefix `/api/v1` is required.

---

## 1. Public E-Commerce APIs

### 1.1 Products

#### GET `/api/v1/products`
Retrieves a list of all products in the catalog (including face, hair, and combo categories).
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": [
      {
        "id": 1,
        "sku": "glow-face",
        "name": "Velra Glow Face Pack",
        "category": "face",
        "description": "...",
        "weight": "25g",
        "price": "69.00",
        "stock_quantity": 150,
        "status": "active"
      }
    ]
  }
  ```

#### GET `/api/v1/products/:id`
Retrieves detailed information for a single product.
- **Response `200 OK`**: (detailed object)
- **Response `404 Not Found`**: Product not found.

---

### 1.2 Checkout and Orders

#### POST `/api/v1/orders`
Places a new order. Creates/updates customer profile, logs a `sale` inventory transaction, and updates product stock levels.
- **Payload**:
  ```json
  {
    "customer": {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "phone": "+91 9999999999",
      "address": "456 Main St, Chennai",
      "state": "Tamil Nadu"
    },
    "items": [
      {
        "id": "glow-face",
        "name": "Velra Glow Face Pack",
        "quantity": 2,
        "price": 69.00,
        "weight": "25g",
        "isCombo": false
      }
    ],
    "subtotal": 138.00,
    "shipping": 40.00,
    "total": 178.00,
    "paymentMethod": "Cash on Delivery"
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "status": "success",
    "statusCode": 201,
    "data": {
      "id": 1,
      "order_id": "VR823719",
      "invoice_no": "INV-2026-89218",
      "customer_id": 1,
      "subtotal": "138.00",
      "shipping": "40.00",
      "total": "178.00",
      "payment_method": "Cash on Delivery",
      "payment_status": "Pending COD",
      "order_status": "Processing",
      "items": [...]
    }
  }
  ```

#### GET `/api/v1/orders/:orderId`
Retrieves detailed order state parameters.
- **Response `200 OK`**: Detailed order object with `items` list and customer info.
- **Response `404 Not Found`**: Order not found.

---

### 1.3 Razorpay Payments

#### POST `/api/v1/payment/create-order`
Creates a Razorpay order in the payment gateway.
- **Payload**:
  ```json
  {
    "orderId": "VR823719",
    "amount": 178.00
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": {
      "id": "rzp_order_mock_123456",
      "entity": "order",
      "amount": 17800,
      "currency": "INR",
      "status": "created"
    }
  }
  ```

#### POST `/api/v1/payment/verify`
Verifies Razorpay payment signature. Updates order `payment_status` to `Paid` in PostgreSQL, adds a record to the `payments` table, and logs the action to `audit_logs`.
- **Payload**:
  ```json
  {
    "orderId": "VR823719",
    "razorpayOrderId": "rzp_order_mock_123456",
    "razorpayPaymentId": "pay_mock_123456",
    "razorpaySignature": "mock_signature_string"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": {
      "success": true,
      "orderId": "VR823719",
      "paymentId": "pay_mock_123456"
    }
  }
  ```

---

### 1.4 Contact Forms

#### POST `/api/v1/contact`
Submits a message query to the `contact_messages` table.
- **Payload**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+91 9999999999",
    "message": "I love the face packs, do you sell them in bulk?"
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "status": "success",
    "statusCode": 201,
    "message": "Your message has been submitted successfully!"
  }
  ```

---

### 1.5 Invoices

#### GET `/api/v1/invoices/:orderId`
Generates invoice data for order confirmation and PDF downloads.
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": {
      "invoiceNo": "INV-2026-89218",
      "orderId": "VR823719",
      "date": "2026-05-31T10:45:00.000Z",
      "paymentStatus": "Paid",
      "paymentMethod": "Razorpay",
      "orderStatus": "Processing",
      "customer": { ... },
      "items": [ ... ],
      "subtotal": "138.00",
      "shipping": "40.00",
      "total": "178.00"
    }
  }
  ```

---

## 2. Protected Admin Portal APIs
Admin routes require authorization via header `Authorization: Bearer <JWT_TOKEN>`.

### 2.1 Authentication

#### POST `/api/v1/admin/login`
Checks credentials and returns administrative details and session JWT.
- **Payload**:
  ```json
  {
    "email": "admin@velraherbal.com",
    "password": "adminpassword123"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "admin": {
        "id": 1,
        "name": "Velra Admin",
        "email": "admin@velraherbal.com",
        "role": "admin"
      }
    }
  }
  ```

---

### 2.2 Metrics & Administration

#### GET `/api/v1/admin/dashboard`
Computes dashboard metrics (e.g. Sales, Processing counts, Low Stock products).
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "statusCode": 200,
    "data": {
      "ordersToday": 2,
      "revenueToday": 178.00,
      "revenueThisMonth": 1297.00,
      "pendingOrders": 3,
      "processingOrders": 2,
      "deliveredOrders": 1,
      "topSellingProducts": [...],
      "topCustomers": [...],
      "lowStockProducts": [...]
    }
  }
  ```

#### GET `/api/v1/admin/orders`
Retrieves a paginated list of all customer orders.

#### GET `/api/v1/admin/revenue`
Retrieves revenue aggregates (Today vs Month).

#### GET `/api/v1/admin/products`
Lists products catalog in backend administration grids.

#### GET `/api/v1/admin/customers`
Retrieves registered database customer profiles.

---

### 2.3 Product Catalog Management

#### POST `/api/v1/products`
Creates a product, logs initial inventory transaction, and writes audit logs.
- **Payload**: Same structure as Product schema.

#### PUT `/api/v1/products/:id`
Updates product specifications. If `stockQuantity` is modified, logs an `adjustment` inventory transaction.

#### DELETE `/api/v1/products/:id`
Removes product.

---

### 2.4 Order Adjustments

#### PUT `/api/v1/orders/:orderId/status`
Updates order status (`Processing`, `Packed`, `Shipped`, `Delivered`, `Cancelled`, `Returned`).
If set to `Cancelled` or `Returned`, automatically logs a positive `return` inventory transaction to place items back in stock.

#### DELETE `/api/v1/orders/:orderId`
Removes order record from database.
