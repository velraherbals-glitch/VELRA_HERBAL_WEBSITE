# Setup and Deployment Guide

Follow these instructions to configure, run, and test the Velra Herbal backend database and server application.

---

## Prerequisites
Ensure the following tools are installed on your local development machine:
- **Node.js**: Version 20 LTS (or higher)
- **NPM**: Default package manager
- **PostgreSQL**: Version 18 (or higher)

---

## 1. Database Setup

### Step 1.1: Create Database
Log in to your PostgreSQL instance (e.g. using `psql`, pgAdmin, or DBeaver) and create the database:
```sql
CREATE DATABASE velra_db;
```

### Step 1.2: Apply Schema
Apply the database schemas (Phase 1 core tables, Phase 2 analytics stubs, and Phase 3 forecasting stubs):
```bash
psql -U postgres -d velra_db -f f:/product/Velra-Website/backend/db/schema.sql
```

### Step 1.3: Seed Initial Data
Seed roles, permissions, administrative credentials, the product catalog, and initial mock data:
```bash
psql -U postgres -d velra_db -f f:/product/Velra-Website/backend/db/seed.sql
```

---

## 2. Server Configuration

### Step 2.1: Environment File
Navigate to the `backend` folder and copy `.env.example` to a new file named `.env`:
```bash
cd backend
copy .env.example .env
```

### Step 2.2: Configure Credentials
Open `.env` in a text editor and adjust values:
```env
PORT=5000
NODE_ENV=development

# Database configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=velra_db
DB_USER=postgres
DB_PASSWORD=your_db_password

# JWT key for security
JWT_SECRET=supersecretvelraherbaljwtkey12345
JWT_EXPIRES_IN=24h

# Razorpay credentials (if integrating live keys)
RAZORPAY_KEY_ID=rzp_test_yourkeyid
RAZORPAY_KEY_SECRET=yourkeysecret
```

---

## 3. Installation and Start

### Step 3.1: Install Packages
Install dependencies defined in `package.json`:
```bash
npm install
```

### Step 3.2: Run Development Server
Start Express with automatic reload via `nodemon`:
```bash
npm run dev
```
The console will log:
```text
🍀 VELRA HERBAL SERVER RUNNING IN [development] MODE
🔗 API Endpoint: http://localhost:5000
```

---

## 4. Run Automated Jest Tests
To run unit and integration tests under Jest:
```bash
npm test
```
The mocked test suite verifies order workflows, Razorpay verification pipelines, and product catalog listings without requiring a running database server.
