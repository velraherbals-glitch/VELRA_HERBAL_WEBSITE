# 🚨 VELRA DISASTER RECOVERY MANUAL
# Emergency Systems Recovery, Diagnostics & Data Restoration

> **Document Class:** Emergency Operational Protocols  
> **Audience:** DevOps Operators, System Engineers, Business Owners  
> **Purpose:** Step-by-step procedures to recover the Velra Herbal platform from critical failures.  
> **Security Notice:** Contains NO credentials. References the confidential **Admin Handbook** for production passwords and API keys.

---

## Table of Contents
1. [Emergency Decision Trees](#1-emergency-decision-trees)
2. [Frontend Outage Recovery](#2-frontend-outage-recovery)
3. [Backend Outage Recovery](#3-backend-outage-recovery)
4. [Database Outage Recovery](#4-database-outage-recovery)
5. [Admin Lockout Recovery](#5-admin-lockout-recovery)
6. [Inventory Correction Protocols](#6-inventory-correction-protocols)
7. [Payment Failures & Gateway Recovery](#7-payment-failures--gateway-recovery)
8. [Database Restoration Procedures](#8-database-restoration-procedures)
9. [Server Migration Guide](#9-server-migration-guide)

---

## 1. Emergency Decision Trees

Use these flowcharts to quickly diagnose and isolate system errors.

### Website Down Decision Tree
```
                           [ Website Down? ]
                                   │
                     Can you load index.html file?
                                   ├──► NO ───► [ FRONTEND FAILURE ]
                                   │            Check Hosting CDN status
                                   │            (Netlify/Vercel) or local files.
                                   │
                                   └──► YES ──► Check API /api/health endpoint
                                                      ├──► Down ──► [ BACKEND FAILURE ]
                                                      │             Check Port 5000 process
                                                      │             & NodeJS server log.
                                                      │
                                                      └──► Up ────► Is DB query failing?
                                                                         ├──► YES ──► [ DATABASE FAILURE ]
                                                                         │            Check Postgres connection
                                                                         │            and pg_ctl status.
                                                                         │
                                                                         └──► NO ───► Check payment gateway
                                                                                      endpoints (Razorpay).
```

### Admin Login Fails Decision Tree
```
                         [ Admin Login Fails? ]
                                   │
                      Does API return 401 Unauthorized?
                                   ├──► YES ──► Check login email & bcrypt password hash.
                                   │            Use password reset tool.
                                   │
                                   └──► NO ───► Does API return 500 Internal Error?
                                                     ├──► YES ──► Check database connection
                                                     │            and if admins table exists.
                                                     │
                                                     └──► NO ───► Does browser block login request?
                                                                       ├──► YES ──► Check CORS settings in .env
                                                                       │            and verify JWT expiry rules.
                                                                       │
                                                                       └──► NO ───► Verify server routing logic.
```

### Inventory Incorrect Decision Tree
```
                      [ Stock Levels Incorrect? ]
                                   │
                      Check inventory_transactions table
                                   ├──► Missing Rows ──► Order was placed but transaction
                                   │                     was not registered. Check API logs
                                   │                     for order creation errors.
                                   │
                                   └──► Rows Exist ───► Check database trigger trg_update_stock
                                                             ├──► Missing ──► Re-create trigger function
                                                             │                in database schema.
                                                             │
                                                             └──► Exists ───► Adjust stock levels
                                                                              manually using SQL.
```

---

## 2. Frontend Outage Recovery

### Symptom: Client website shows 404 Not Found, DNS errors, or fails to render.

1. **Verify Local File Integrity:**
   Ensure the static HTML files (`index.html`, `shop.html`, etc.) exist in the website directory `f:/product/Velra-Website/`.
2. **Diagnose Host/CDN Status:**
   If the site is deployed to Netlify, check the Netlify status board to ensure their CDN is operational.
3. **Verify API Address Configuration:**
   Open the browser inspection console (F12) -> Network tab. If API requests fail, ensure `API_BASE_URL` in `script.js` matches your active backend instance.
4. **Fix DNS & Domain Mapping:**
   If using custom domains (e.g. `velraherbal.com`), check your registrar dashboard (e.g. Namecheap) to ensure DNS records are pointing to the correct Netlify nameservers.

---

## 3. Backend Outage Recovery

### Symptom: Frontend loads but cannot retrieve products; checkout operations fail with HTTP 502/504 errors.

1. **Check Process Port Availability:**
   Confirm whether a node process is listening on the default port:
   ```powershell
   netstat -ano | findstr :5000
   ```
2. **Kill Hanging Instances:**
   If the port is occupied by a hanging node process, terminate it:
   ```powershell
   Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
   ```
3. **Analyze Server Logs:**
   Navigate to the backend directory and review the terminal logs. If running with PM2, view logs using:
   ```powershell
   pm2 logs
   ```
4. **Fix Module Exceptions:**
   If the log indicates missing dependencies, run:
   ```powershell
   npm install
   ```
5. **Verify Security Settings:**
   Ensure your frontend URL is included in the `CORS_ORIGIN` variable inside `backend/.env`.

---

## 4. Database Outage Recovery

### Symptom: Backend starts but crashes immediately with database connection errors (`ECONNREFUSED`).

1. **Check Database Server Status:**
   Check the status of your local PostgreSQL instance:
   ```powershell
   & "D:\postgress sql\bin\pg_ctl.exe" status -D "D:\postgress sql\data"
   ```
2. **Start the Database Process:**
   If the database is stopped, start it:
   ```powershell
   & "D:\postgress sql\bin\pg_ctl.exe" start -D "D:\postgress sql\data"
   ```
3. **Remove Stale Lock File:**
   If PostgreSQL crashed during a power failure, a stale lock file may prevent it from starting. Delete the PID lock file:
   ```powershell
   Remove-Item "D:\postgress sql\data\postmaster.pid" -Force -ErrorAction SilentlyContinue
   ```
   Then run the startup command again.
4. **Reconcile Host Port Assignments:**
   Verify that your database port configuration in `backend/.env` matches the active PostgreSQL port.

---

## 5. Admin Lockout Recovery

### Symptom: Admin login requests fail, or the credentials are lost.

1. **Verify Admin User Row:**
   Log in to the database via command line and verify that the admin user exists:
   ```powershell
   # Access DB psql console (For passwords, refer to the Admin Handbook)
   & "D:\postgress sql\bin\psql.exe" -U postgres -d velra_db
   ```
   Run this SQL query:
   ```sql
   SELECT id, email, role FROM admins;
   ```
2. **Re-create Default Admin Account:**
   If the table is empty, run the seed script to insert the default admin user:
   ```sql
   INSERT INTO admins (name, email, password_hash, role)
   VALUES ('Velra Admin', 'admin@velraherbal.com', '$2b$10$EpJNz0q3pQW/b225h.GeqOxC8hWn3w0X.tFux1uI8k1Z4W8l6w.2q', 'admin');
   ```
3. **Reset Lost Admin Password:**
   If you need to update the password for `admin@velraherbal.com`:
   1. Generate a new bcrypt hash (replace `NEW_PASSWORD`):
      ```powershell
      node -e "require('bcrypt').hash('NEW_PASSWORD', 10).then(h => console.log(h))"
      ```
   2. Update the admin user record:
      ```sql
      UPDATE admins SET password_hash = 'YOUR_NEW_HASH' WHERE email = 'admin@velraherbal.com';
      ```

---

## 6. Inventory Correction Protocols

### Symptom: Product page shows out of stock, but physical items are available in the warehouse.

1. **Verify Stock Trigger Functionality:**
   Verify that the stock auto-update trigger is active in the database:
   ```sql
   SELECT tgname FROM pg_trigger WHERE tgname = 'trg_update_stock';
   ```
2. **Re-create Missing Trigger:**
   If the trigger is missing, run these SQL commands to re-create it:
   ```sql
   CREATE OR REPLACE FUNCTION update_product_stock()
   RETURNS TRIGGER AS $$
   BEGIN
       UPDATE products SET stock_quantity = stock_quantity + NEW.quantity WHERE id = NEW.product_id;
       UPDATE products SET status = CASE WHEN stock_quantity <= 0 THEN 'out_of_stock' ELSE 'active' END WHERE id = NEW.product_id;
       RETURN NEW;
   END;
   $$ LANGUAGE plpgsql;

   CREATE TRIGGER trg_update_stock
   AFTER INSERT ON inventory_transactions
   FOR EACH ROW EXECUTE FUNCTION update_product_stock();
   ```
3. **Correct Stock Levels Manually:**
   To adjust the stock quantity of a product, insert an inventory transaction:
   ```sql
   -- Find the product ID
   SELECT id, name, stock_quantity FROM products WHERE sku = 'glow-face';

   -- Insert adjustment transaction (+50 stock)
   INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes)
   VALUES (1, 'adjustment', 50, 'Manual audit reconciliation');
   ```

---

## 7. Payment Failures & Gateway Recovery

### Symptom: Customers report payment failures; orders are stuck in 'Pending' status.

1. **Investigate Razorpay Logs:**
   Log in to the Razorpay Dashboard to inspect payment logs. Check if payments are arriving but failing to authorize.
2. **Verify Webhook Delivery:**
   If payments are processed successfully in Razorpay but the order status is not updated to `Paid` in the backend, verify that your backend endpoint can receive webhook notifications.
3. **Process Payments Manually:**
   If a customer was charged successfully but the order remains marked as `Pending`, change the payment status manually using SQL:
   ```sql
   UPDATE orders SET payment_status = 'Paid', order_status = 'Processing' WHERE order_id = 'VR628943';
   ```
4. **Enable Emergency Mock Mode:**
   If the payment gateway experiences an outage, you can temporarily switch the backend to mock payment mode by clearing `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env` and restarting the application.

---

## 8. Database Restoration Procedures

To restore your database from a backup file (e.g. `velra_db_backup.dump`):

1. **Stop the Application Server:**
   Ensure no active connections exist to the database.
2. **Re-create the Database:**
   ```powershell
   & "D:\postgress sql\bin\psql.exe" -U postgres -c "DROP DATABASE IF EXISTS velra_db;"
   & "D:\postgress sql\bin\psql.exe" -U postgres -c "CREATE DATABASE velra_db;"
   ```
3. **Run the pg_restore Utility:**
   ```powershell
   & "D:\postgress sql\bin\pg_restore.exe" -U postgres -d velra_db "F:\product\Velra-Website\backend\velra_db_backup.dump"
   ```
4. **Verify Table Restorations:**
   Verify that database tables were restored correctly:
   ```sql
   SELECT COUNT(*) FROM products;
   ```

---

## 9. Server Migration Guide

To migrate the application to a new host:

### Step 1: Export Current Database
Run the backup command on your source host:
```powershell
& "D:\postgress sql\bin\pg_dump.exe" -U postgres -d velra_db -F c -f "F:\product\Velra-Website\backend\migration.dump"
```

### Step 2: Set Up Destination Environment
1. Install Node.js (v18 or higher) and PostgreSQL (v12 or higher) on the new host.
2. Copy the website source files (excluding `node_modules` and `.env`) to the new server.

### Step 3: Import Database Scheme
1. Create a database named `velra_db` on the target host.
2. Restore the database schema using your backup file:
   ```powershell
   pg_restore -U postgres -d velra_db migration.dump
   ```

### Step 4: Configure Variables & Start Server
1. Create a new `.env` configuration file on your target host.
2. Run `npm install` inside the `backend/` folder.
3. Start the application backend using PM2 or Node.js.
4. Verify system functionality by checking the health endpoint.

---
*End of Document. Velra Disaster Recovery Manual.*
