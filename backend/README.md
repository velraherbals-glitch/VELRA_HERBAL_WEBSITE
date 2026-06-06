# Velra Herbal E-Commerce Backend

This is the production-grade REST API backend for the **Velra Herbal** luxury organic skincare and haircare e-commerce platform.

---

## Technical Stack
- **Runtime**: Node.js v20 LTS
- **Framework**: Express.js
- **Database**: PostgreSQL v18 (using parameterized queries via `pg` pool)
- **Security**: CORS, Helmet, rate-limiting (`express-rate-limit`)
- **Authentication**: JWT & `bcrypt` password hashing
- **Validation**: Joi (payload parsing/sanitization)
- **Testing**: Jest & Supertest
- **Payment Gateway**: Official Razorpay Node SDK

---

## Directory Structure
```
backend/
├── server.js                 # App entry point & routing configuration
├── package.json              # Script runner & dependencies declarations
├── .env                      # Local development secrets
├── .env.example              # Environments setup template
├── README.md                 # Project & API documentation
├── config/
│   ├── db.js                 # PostgreSQL Pool connection manager
│   ├── razorpay.js           # Razorpay SDK initialization
│   └── security.js           # Helmet, CORS & Rate limiting setups
├── db/
│   ├── schema.sql            # Core database schema (Phases 1-3)
│   └── seed.sql              # Initial product catalog & admin user seeds
├── src/
│   ├── routes/
│   │   └── api/v1/           # Express router endpoints
│   ├── controllers/          # HTTP request handlers & Joi routing
│   ├── services/             # Core business logic layer
│   ├── middlewares/          # Auth guards, central error logs, schema validation
│   └── utils/                # Validation schemas definitions
└── tests/                    # Jest automated suites
```

---

## Setup Guide

### 1. Database Initialization
Ensure PostgreSQL is running locally on port `5432`. Connect as superuser (`postgres`) and execute:
```sql
CREATE DATABASE velra_db;
```
Then run the schema and seed files on `velra_db`:
```bash
psql -U postgres -d velra_db -f db/schema.sql
psql -U postgres -d velra_db -f db/seed.sql
```
*Note: This creates the tables and sets up a default admin:*
- **Email**: `admin@velraherbal.com`
- **Password**: `adminpassword123`

### 2. Dependency Installation
Navigate to the `backend/` directory and install the packages:
```bash
cd backend
npm install
```

### 3. Running Server
Configure variables inside `.env` (refer to `.env.example`).
Start the development server with live reload:
```bash
npm run dev
```
The server launches at `http://localhost:5000`.

### 4. Running Tests
Run the Jest automated test suite:
```bash
npm test
```

---

## API Documentation

### Public Endpoints

#### Orders
- **POST `/api/v1/orders`**: Place a COD or Razorpay order. Deducts inventory stock.
  *Payload:*
  ```json
  {
    "customer": {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "phone": "+91 9999999999",
      "address": "456 Greenfield St, Chennai",
      "state": "Tamil Nadu"
    },
    "items": [
      { "id": "glow-face", "name": "Velra Glow Face Pack", "quantity": 1, "price": 69.00 }
    ],
    "subtotal": 69.00,
    "shipping": 40.00,
    "total": 109.00,
    "paymentMethod": "Cash on Delivery"
  }
  ```
- **GET `/api/v1/orders/:orderId`**: Retrieve detailed order parameters.

#### Payments
- **POST `/api/v1/payment/create-order`**: Initialize a Razorpay checkout transaction.
- **POST `/api/v1/payment/verify`**: Verify Razorpay signature and update order status to `Paid`.

#### Products
- **GET `/api/v1/products`**: List the product catalog.
- **GET `/api/v1/products/:id`**: Get single product specifications.

#### Contact Inquiries
- **POST `/api/v1/contact`**: Submit a customer contact query.

#### Invoices
- **GET `/api/v1/invoices/:orderId`**: Retrieve detailed invoice billing data.

---

### Admin Authenticated Endpoints (Header: `Authorization: Bearer <JWT>`)

#### Authentication
- **POST `/api/v1/admin/login`**: Sign in with administrative credentials. Returns a JWT.
  *Payload:*
  ```json
  { "email": "admin@velraherbal.com", "password": "adminpassword123" }
  ```

#### Operations & Metrics
- **GET `/api/v1/admin/dashboard`**: Fetch dashboard statistics (Revenue Today/Month, Top Sellers, Low Stock alert warnings).
- **GET `/api/v1/admin/orders`**: Listing of all sales orders.
- **GET `/api/v1/admin/revenue`**: Summary of operational revenues.
- **GET `/api/v1/admin/products`**: Catalog manager items listing.
- **GET `/api/v1/admin/customers`**: Database customer list.

#### Product Catalog Management
- **POST `/api/v1/products`**: Create a new product.
- **PUT `/api/v1/products/:id`**: Update product specifications and manual stock adjustment.
- **DELETE `/api/v1/products/:id`**: Delete a product.

#### Order Management
- **PUT `/api/v1/orders/:orderId/status`**: Update order status (`Processing`, `Packed`, `Shipped`, `Delivered`, `Cancelled`, `Returned`). Refund items on `Cancelled` or `Returned`.
- **DELETE `/api/v1/orders/:orderId`**: Remove an order.

---

## Phase 2 & Phase 3 Scaffolding

### Phase 2: Analytics & Business Intelligence
- Database structures seeded in `schema.sql` (`analytics_daily`, `analytics_monthly`, `product_metrics`, `customer_segments`).
- Service architecture stubbed in `src/services/analyticsService.js` with placeholders for tracking, segment profiling, and metrics calculations.

### Phase 3: Sales Forecasting
- Database structures seeded in `schema.sql` (`sales_forecasts`, `demand_forecasts`).
- Service architecture stubbed in `src/services/forecastService.js` returning pre-calculated forecasting models without overhead AI/ML packages.
