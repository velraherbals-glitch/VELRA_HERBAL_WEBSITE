# 🛠️ VELRA DEVELOPER HANDBOOK
# Core Tech Stack, Architecture & Implementation Guide

> **Document Class:** Technical Reference Manual  
> **Audience:** Core Developers, Agencies, Freelancer Teams  
> **Purpose:** Setup, build, test, extend, and deploy the Velra Herbal platform.  
> **Security:** Contains NO production passwords or gateway secrets. Refer to the Admin Handbook for credentials.

---

## Table of Contents
1. [System Architecture Diagram](#1-system-architecture-diagram)
2. [Codebase & Folder Structure](#2-codebase--folder-structure)
3. [Frontend System Design](#3-frontend-system-design)
4. [Backend Layered Architecture](#4-backend-layered-architecture)
5. [Database Architecture & Schema](#5-database-architecture--schema)
6. [API Endpoints Reference](#6-api-endpoints-reference)
7. [Module Walkthroughs](#7-module-walkthroughs)
8. [Local Development Environment Setup](#8-local-development-environment-setup)
9. [Configuration Variables (.env Template)](#9-configuration-variables-env-template)
10. [Build & Testing Protocols](#10-build--testing-protocols)
11. [Production Deployment Protocols](#11-production-deployment-protocols)
12. [Troubleshooting & Bug Fixes](#12-troubleshooting--bug-fixes)
13. [Recovery & Upgrade Procedures](#13-recovery--upgrade-procedures)

---

## 1. System Architecture Diagram

The Velra Herbal platform is built using a highly responsive, decoupled architecture.

```
+---------------------------------------------------------------------------------+
|                                BROWSER LAYER                                    |
|   Static HTML5 / CSS3 / ES6+ JavaScript  <--- Stored in local browser storage   |
+---------------------------------------------------------------------------------+
          │                                      ▲
     HTTP Requests                       JSON Responses
     (CORS Approved)                     (REST Format)
          │                                      │
          ▼                                      │
+---------------------------------------------------------------------------------+
|                             BACKEND API (Node.js/Express)                        |
|                                                                                 |
|   ┌───────────────────────────┐      ┌──────────────────────────────────────┐   |
|   │     API Routing Layer     │ ───► │        Security Middleware           │   |
|   │   (routes/api/v1/*.js)    │      │  (CORS, Helmet, Rate-Limit, Auth)    │   |
|   └───────────────────────────┘      └──────────────────────────────────────┘   |
|                 │                                      ▲                        |
|                 ▼                                      │                        |
|   ┌───────────────────────────┐      ┌──────────────────────────────────────┐   |
|   │     Controller Layer      │ ───► │        Business Service Layer        │   |
|   │  (controllers/*.js)       │      │  (services/*.js - Razorpay / Bcrypt) │   |
|   └───────────────────────────┘      └──────────────────────────────────────┘   |
+---------------------------------------------------------------------------------+
                                     │
                             node-postgres (pg)
                             Connection Pool
                                     │
                                     ▼
+---------------------------------------------------------------------------------+
|                            DATABASE LAYER (PostgreSQL 18)                       |
|                                                                                 |
|   ┌───────────────────────────┐      ┌──────────────────────────────────────┐   |
|   │    Relational Schemas     │ ───► │      Auto-Stock Triggers             │   |
|   │    (15 Core & Phase Tables)│     │     (trg_update_stock function)      │   |
|   └───────────────────────────┘      └──────────────────────────────────────┘   |
+---------------------------------------------------------------------------------+
```

---

## 2. Codebase & Folder Structure

```
f:\product\Velra-Website\
│
├── index.html              # Homepage storefront
├── shop.html               # Searchable catalog
├── product.html            # Individual product view
├── checkout.html           # Checkout logic & form
├── confirmation.html       # Order completion view
├── invoice.html            # Print receipt page
├── contact.html            # Customer email-message portal
├── admin.html              # Login & management panel dashboard
├── style.css               # Global glassmorphism stylesheet
├── script.js               # Main frontend operations logic (Cart, checkout calls)
├── admin.js                # Admin operations controller
│
└── backend/                # Backend API Application
    ├── server.js           # Server initializer & routing gateway
    ├── .env.example        # Environment variable template
    ├── package.json        # Node dependency map
    │
    ├── config/             # Systems configurations
    │   ├── db.js          # pg Connection Pool setup
    │   ├── razorpay.js    # Razorpay SDK initialization
    │   └── security.js    # Security plugins & CORS parameters
    │
    ├── db/                 # DB migrations & seed scripts
    │   ├── schema.sql      # Database structure declarations
    │   └── seed.sql        # Setup seeds (Admins, Products, Orders)
    │
    ├── src/
    │   ├── controllers/    # API Controllers
    │   │   ├── adminController.js
    │   │   ├── contactController.js
    │   │   ├── customerController.js
    │   │   ├── orderController.js
    │   │   ├── paymentController.js
    │   │   └── productController.js
    │   │
    │   ├── services/      # Core business services
    │   │   ├── adminService.js
    │   │   ├── auditService.js
    │   │   ├── customerService.js
    │   │   ├── orderService.js
    │   │   ├── paymentService.js
    │   │   └── productService.js
    │   │
    │   ├── middlewares/    # Custom Express Middlewares
    │   │   ├── auth.js     # JWT Token Authenticator
    │   │   ├── errorHandler.js # Error Interceptor
    │   │   └── validate.js # Joi Schema Validation Middleware
    │   │
    │   ├── utils/
    │   │   └── validationSchemas.js # Joi schemas
    │   │
    │   └── routes/api/v1/  # Explicit API route mappings
    │       ├── adminRoutes.js
    │       ├── contactRoutes.js
    │       ├── customerRoutes.js
    │       ├── orderRoutes.js
    │       ├── paymentRoutes.js
    │       └── productRoutes.js
    │
    └── simulate_checkout.js # QA checkout simulation script
```

---

## 3. Frontend System Design

The client side is light, framework-free, and relies on vanilla JS to fetch data asynchronously from the backend.

* **State Management:** Shopping cart items, product quantities, and details are stored in the client browser's `localStorage` as JSON.
* **Asynchronous Calls:** The site uses the standard browser `fetch()` API.
* **Component Styling:** Styled with modular variables in `style.css`, featuring a dark-mode palette, soft gradients, and glassmorphism (frosted borders and background backdrops).

---

## 4. Backend Layered Architecture

The Express server utilizes a strict Separation of Concerns (SoC) model:

1. **Routing:** `routes/` intercept client HTTP endpoints and verify structural parameters using `middlewares/validate.js` (powered by Joi).
2. **Controller:** `controllers/` read request params, handle Express routing states, and pass variables to appropriate services.
3. **Services:** `services/` execute transactional logic. They run database queries, manage authentication, and handle third-party service connections.
4. **Database Access:** `config/db.js` exports a shared PostgreSQL client connection pool to minimize performance overhead.

---

## 5. Database Architecture & Schema

The database consists of **15 relational tables** divided into Core E-Commerce, Analytics, Forecasting, and Infrastructure.

```
                                  +-------------------+
                                  |     customers     |
                                  +-------------------+
                                  | id (PK)           |
                                  | name              |
                                  | email (UNIQUE)    |
                                  | ...               |
                                  +-------------------+
                                            │
                                            │ 1
                                            │
                                            ▼ n
+-------------------+             +-------------------+
|     products      |             |      orders       |
+-------------------+             +-------------------+
| id (PK)           |             | id (PK)           |
| sku (UNIQUE)      |             | order_id (UNIQUE) |
| name              |             | customer_id (FK)  |
| stock_quantity    |             | subtotal, total   |
| status            |             | payment_status    |
+-------------------+             +-------------------+
          │                                 │
          │ 1                               │ 1
          ├─────────────────┐               │
          │                 │               ▼ n
          │                 │     +-------------------+
          │                 │     |    order_items    |
          │                 │     +-------------------+
          │                 │     | id (PK)           |
          │                 │     | order_id (FK)     |
          │                 ▼ n   | product_id (FK)   |
          │        +------------------+  | quantity, price   |
          │        |   inventory_tx   |  +-------------------+
          │        +------------------+
          │        | id (PK)          |
          │        | product_id (FK)  |
          │        | quantity         |
          ▼ n      | transaction_type |
+------------------+------------------+
| product_metrics  |
+------------------+
| id (PK)          |
| product_id (FK)  |
| views_count      |
+------------------+
```

### PostgreSQL Core DDL Structure
```sql
-- Core E-commerce Products
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    weight VARCHAR(50),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Core Order Headers
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    invoice_no VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT REFERENCES customers(id) ON DELETE SET NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    shipping DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(100) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    order_status VARCHAR(50) NOT NULL DEFAULT 'Processing',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 6. API Endpoints Reference

All request and response structures must use `application/json`.

### Public Store Endpoints

* **Get Product Catalog**
  * `GET /api/v1/products`
  * Response: `{"status": "success", "data": [...]}`

* **Get Specific Product details**
  * `GET /api/v1/products/:sku`
  * Response: `{"status": "success", "data": {...}}`

* **Create Order Checkout**
  * `POST /api/v1/orders`
  * Payload:
    ```json
    {
      "customer": { "name": "Raj", "email": "raj@domain.com", "phone": "9999999999", "address": "123 Street", "state": "Tamil Nadu" },
      "items": [{ "id": "glow-face", "name": "Face Pack", "quantity": 1, "price": 69.00, "weight": "25g", "isCombo": false }],
      "subtotal": 69.00, "shipping": 40.00, "total": 109.00, "paymentMethod": "Cash on Delivery"
    }
    ```
  * Response: `{"status": "success", "data": {"order_id": "VR123456", "invoice_no": "INV-2026-102", "customer_id": 1, "total": "109.00", "payment_status": "Pending"}}`

---

### Protected Admin Endpoints
*Requires header: `Authorization: Bearer <jwt_token>`*

* **Fetch Dashboard Indicators**
  * `GET /api/v1/admin/dashboard`
  * Response: `{"status": "success", "data": {"ordersToday": 5, "revenueToday": 1350, "lowStockProducts": [...]}}`

* **Update Order Status**
  * `PUT /api/v1/orders/:orderId/status`
  * Payload: `{"status": "Shipped"}`
  * Response: `{"status": "success", "message": "Order status updated successfully."}`

---

## 7. Module Walkthroughs

### 1. Products Module
* `productController.js` processes requests for catalog listings.
* Fetches data from `productService.js`, which queries PostgreSQL using explicit `pg` command queries.

### 2. Orders Module
* Runs checkouts using an ACID transaction block:
  1. Inserts customer details (uses PostgreSQL `ON CONFLICT (email) DO UPDATE` to upsert details).
  2. Creates order header with a random order ID (e.g., `VR` + 6 random digits).
  3. Loops through order items and inserts them into `order_items`.
  4. Records the inventory deduction in `inventory_transactions`.

### 3. Inventory Module
* Operates on the trigger function `update_product_stock()`. When a transaction is inserted:
  * Adds positive or negative quantities to the product stock level.
  * Dynamically changes the status to `out_of_stock` if inventory drops below `1`.

### 4. Payments Module
* If the user selects Razorpay:
  1. Requests a Razorpay Order ID from `paymentService.createRazorpayOrder()`.
  2. Bypasses the SDK call and returns a mock payment payload if credentials are not configured in `.env`.
  3. Verifies signatures by generating an HMAC-SHA256 signature using the secret key and compares it against the client's signature payload.

---

## 8. Local Development Environment Setup

Ensure Node.js and PostgreSQL are installed.

1. **Database Restoration:**
   Open terminal and create the local database:
   ```powershell
   & "D:\postgress sql\bin\createdb.exe" -U postgres -p 5432 velra_db
   ```
   Apply schemas and seed default entries:
   ```powershell
   & "D:\postgress sql\bin\psql.exe" -U postgres -d velra_db -f backend/db/schema.sql
   & "D:\postgress sql\bin\psql.exe" -U postgres -d velra_db -f backend/db/seed.sql
   ```

2. **Backend Server Setup:**
   ```powershell
   cd f:\product\Velra-Website\backend
   $env:PATH = "D:\node js;" + $env:PATH
   npm install
   node server.js
   ```

3. **Frontend Server Setup:**
   Run a simple HTTP server to avoid CORS issues:
   ```powershell
   npx serve -p 8080 ..
   ```

---

## 9. Configuration Variables (.env Template)

Copy this template to create your local `backend/.env` file:

```env
# Server Instance Variables
PORT=5000
NODE_ENV=development

# Database Pool Settings
DB_HOST=localhost
DB_PORT=5432
DB_NAME=velra_db
DB_USER=postgres
DB_PASSWORD=YOUR_DB_PASSWORD_HERE

# Security & Authorization
JWT_SECRET=YOUR_JWT_SECRET_STRING_HERE
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,http://localhost:5000

# Payment Gateways (Leave blank to use mock mode in development)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

---

## 10. Build & Testing Protocols

Because the client application uses vanilla components, no bundling step is required.

### End-to-End QA Testing Script
The backend includes a QA check script to test the database structure, customer creation, order processing, and auto-stock triggers in one run.

Execute the check script from the backend directory:
```powershell
node simulate_checkout.js
```
The script will return order verification parameters and output database transaction results.

---

## 11. Production Deployment Protocols

### Frontend Deployment (Netlify)
1. Drag the parent directory (excluding the `backend/` folder) into the Netlify manual deploy console.
2. In `script.js` and `admin.js`, update the API base URL parameter:
   ```javascript
   const API_BASE_URL = "https://your-backend-instance.railway.app";
   ```

### Backend & Database Deployment (Railway)
1. Initialize a new PostgreSQL database service on Railway.
2. Connect your repository to a Node web service.
3. Configure the environment variables in Railway's environment dashboard matching `.env.example`.
4. Deploy the database schema using Railway's CLI or psql tool:
   ```powershell
   psql -h <railway_db_host> -U postgres -d railway -f backend/db/schema.sql
   ```

---

## 12. Troubleshooting & Bug Fixes

### 1. Database Pool Exceeded Errors
* **Symptom:** API requests hang or time out with database errors.
* **Diagnosis:** Check `config/db.js`. Ensure you are exporting a single `new Pool()` instance instead of instantiating client pools inside routes.
* **Remedy:** Ensure all db queries run through `pool.query()` which handles auto-release.

### 2. JWT Verification Fails Post-Server Restart
* **Symptom:** Admin users are logged out whenever the server restarts.
* **Diagnosis:** `JWT_SECRET` is generated dynamically at launch instead of being loaded from `.env`.
* **Remedy:** Ensure `JWT_SECRET` is defined in `.env` and loaded correctly on launch.

---

## 13. Recovery & Upgrade Procedures

### How to Add a New Product to the Catalog
To add a new product to the catalog, run this SQL insert:
```sql
INSERT INTO products (sku, name, category, description, weight, price, stock_quantity)
VALUES ('new-product-sku', 'Product Name', 'face', 'Description here', '25g', 99.00, 50);
```

### Upgrading Node Packages Safely
1. Run `npm audit` to check for security vulnerabilities.
2. Update packages using minor semantic versioning: `npm update`.
3. Run the automated testing script `node simulate_checkout.js` to verify application integrity.

---
*End of Document. Velra Developer Handbook.*
