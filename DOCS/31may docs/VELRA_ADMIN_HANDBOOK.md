# 🔐 VELRA ADMIN HANDBOOK
# Confidential System Administration, Credentials & Maintenance Vault

> **⚠️ WARNING: CONFIDENTIAL DOCUMENT**  
> **Audience:** Authorized System Administrators & Business Owners ONLY.  
> **Security Notice:** Contains plain-text credentials, database access passwords, JWT secrets, and emergency backup configurations. DO NOT distribute, upload, or check this file into public version control repositories (VCS).

---

## Table of Contents
1. [Administrative Access Credentials](#1-administrative-access-credentials)
2. [Database Connection Vault](#2-database-connection-vault)
3. [Token Security & Authentication Key (JWT)](#3-token-security--authentication-key-jwt)
4. [Master Production Environment Configuration (.env)](#4-master-production-environment-configuration-env)
5. [Razorpay Payment Gateway Setup](#5-razorpay-payment-gateway-setup)
6. [SMTP Email Infrastructure](#6-smtp-email-infrastructure)
7. [Cloud Hosting & Domain Accounts](#7-cloud-hosting--domain-accounts)
8. [Systems Workflows (ASCII Diagrams)](#8-systems-workflows-ascii-diagrams)
9. [Backup Protocols & Scheduling](#9-backup-protocols--scheduling)
10. [Database Restoration Procedures](#10-database-restoration-procedures)
11. [Monitoring & Health Diagnostics](#11-monitoring--health-diagnostics)
12. [Server Startup & Restart Procedures](#12-server-startup--restart-procedures)
13. [Production Maintenance SOP](#13-production-maintenance-sop)
14. [Emergency Action Procedures](#14-emergency-action-procedures)

---

## 1. Administrative Access Credentials

Use these details to access the management back-office console.

| Field | Configuration Value | Security Level |
|---|---|---|
| **Dashboard URL** | `f:\product\Velra-Website\admin.html` (Local development)<br>Production: `https://velraherbal.com/admin.html` | Public Endpoint |
| **Admin User Name** | Velra Admin | Non-sensitive |
| **Login Email** | `admin@velraherbal.com` | High |
| **Default Password** | `adminpassword123` | Critical |
| **Bcrypt Hash in DB** | `$2b$10$EpJNz0q3pQW/b225h.GeqOxC8hWn3w0X.tFux1uI8k1Z4W8l6w.2q` | High |

---

## 2. Database Connection Vault

Configuration parameters for the local PostgreSQL database instance.

* **DB Engine:** PostgreSQL 18.4 (msvc-19.44)
* **Local Data Path:** `D:\postgress sql\data\`
* **Database Name:** `velra_db`
* **Port:** `5432`
* **Username:** `postgres`
* **Password:** `root123`

---

## 3. Token Security & Authentication Key (JWT)

Admin login sessions generate signed JWT (JSON Web Token) strings.

* **JWT Secret Key:** `supersecretvelraherbaljwtkey12345`
* **JWT Token Lifespan:** `24h` (Requires re-login after 24 hours of inactivity)

---

## 4. Master Production Environment Configuration (.env)

This block represents the complete active `backend/.env` file containing local development credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=velra_db
DB_USER=postgres
DB_PASSWORD=root123

# JWT Configuration
JWT_SECRET=supersecretvelraherbaljwtkey12345
JWT_EXPIRES_IN=24h

# Razorpay Configuration (Blank triggers built-in mock mode)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Security Settings
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080,http://localhost:5000,http://127.0.0.1:5000
```

---

## 5. Razorpay Payment Gateway Setup

### 1. API Keys Credentials
* **Mode:** Test (Bypassed if keys are blank)
* **Production Key ID:** `[Insert Live Key ID - Format: rzp_live_xxxxxxxx]`
* **Production Key Secret:** `[Insert Live Secret - Format: xxxxxxxxxxxxxxxxxxxxxxxx]`

### 2. Switching from Development to Production Mode
1. Log in to your Razorpay Account Dashboard.
2. Navigate to **Account & Settings** -> **API Keys**.
3. Copy your live API Key ID and Secret.
4. Replace the blank values in `backend/.env` with your live credentials:
   ```env
   RAZORPAY_KEY_ID=rzp_live_yourLiveKeyId
   RAZORPAY_KEY_SECRET=yourLiveKeySecret
   ```
5. Restart your Node.js application to apply changes.

---

## 6. SMTP Email Infrastructure

*Used for sending transactional notifications in future development phases.*

* **SMTP Host:** `smtp.gmail.com` (Example: using Google Workspace)
* **SMTP Port:** `587` (TLS)
* **SMTP User:** `notifications@velraherbal.com`
* **SMTP Password:** `[Insert 16-character Google App Password here]`

---

## 7. Cloud Hosting & Domain Accounts

### 1. Frontend Hosting (Netlify)
* **Account Email:** `admin@velraherbal.com`
* **Site Name:** `velra-herbal`
* **URL:** `https://velra-herbal.netlify.app`

### 2. Backend & DB Hosting (Railway)
* **Account Email:** `admin@velraherbal.com`
* **Service Name:** `velra-api`
* **Database Service:** PostgreSQL Container

### 3. Domain Registrar (Namecheap)
* **Registered Domain:** `velraherbal.com`
* **DNS Settings:** Pointing CNAME and A-records to Netlify servers.

---

## 8. Systems Workflows (ASCII Diagrams)

### Admin Login Workflow
```
[Admin UI] ──► Submits Email/Password ──► [Backend API]
                                               │
               Generates Token ◄── Bcrypt Matches Hash?
                      │                        │
                      ▼                        ▼
               Sends JWT Token            Return 401
             (Saved in LocalStorage)     Unauthorized
```

### Admin Dashboard Workflow
```
[Admin UI] ──► GET /admin/dashboard + Token ──► [JWT Middleware]
                                                      │
               Dashboard Data ◄── Query DB ◄── Token Verified?
                      │                               │
                      ▼                               ▼
               Render Graphs & Tables            Return 403 Forbidden
```

### Backup Workflow
```
[Scheduler/Cron] ──► Runs pg_dump Command ──► Generates Binary dump
                                                     │
         Cloud Copy ◄── Local Disk Storage ◄─────────┘
        (Google Drive)
```

### Restore Workflow
```
[Admin Operator] ──► Drops Current DB ──► Recreates Fresh Schema
                                                 │
          Sanity Check Passed ◄── Restores Dump ─┘
```

---

## 9. Backup Protocols & Scheduling

To protect customer order histories, you must maintain a regular database backup schedule.

### Manual Backup Command (PowerShell)
Execute this command in a PowerShell terminal as Administrator:
```powershell
& "D:\postgress sql\bin\pg_dump.exe" -U postgres -d velra_db -F c -f "F:\product\Velra-Website\backend\velra_db_backup.dump"
```
*Note: This generates a compressed binary file containing the complete database schema and all table data.*

### Automated Daily Backup Script (Windows Task Scheduler)
1. Create a batch file named `db_backup.bat`:
   ```bat
   @echo off
   SET pg_password=root123
   "D:\postgress sql\bin\pg_dump.exe" -U postgres -d velra_db -F c -f "F:\product\Velra-Website\backend\backups\velra_backup_%date:~-4%-%date:~3,2%-%date:~0,2%.dump"
   ```
2. Open Windows Task Scheduler and create a new task that runs `db_backup.bat` daily at 2:00 AM.

---

## 10. Database Restoration Procedures

In case of data corruption or data loss:

1. **Terminate existing backend connections:**
   Stop the Node.js backend application to release active pool connections.
2. **Drop and Recreate Database:**
   ```powershell
   & "D:\postgress sql\bin\psql.exe" -U postgres -c "DROP DATABASE IF EXISTS velra_db;"
   & "D:\postgress sql\bin\psql.exe" -U postgres -c "CREATE DATABASE velra_db;"
   ```
3. **Execute Restore command:**
   ```powershell
   & "D:\postgress sql\bin\pg_restore.exe" -U postgres -d velra_db "F:\product\Velra-Website\backend\velra_db_backup.dump"
   ```
4. **Restart Backend:**
   Start the Node.js application and run health check verification.

---

## 11. Monitoring & Health Diagnostics

Monitor server resources and API availability.

### 1. Local Log File Locations
* **PostgreSQL Engine Log:** `D:\postgress sql\data\log\postgresql-YYYY-MM-DD.log`
* **Node.js PM2 Console Logs (Production):** `~/.pm2/logs/server-out.log`

### 2. Live Health Endpoint
Query the public health check endpoint to verify server status:
`http://localhost:5000/api/health`
Expected response:
`{"status":"success","message":"Velra Herbal Backend Server is healthy and running."}`

---

## 12. Server Startup & Restart Procedures

Use these commands to start or restart application components:

### Starting PostgreSQL (Windows)
```powershell
& "D:\postgress sql\bin\pg_ctl.exe" start -D "D:\postgress sql\data"
```

### Stopping PostgreSQL
```powershell
& "D:\postgress sql\bin\pg_ctl.exe" stop -D "D:\postgress sql\data"
```

### Restarting the Node.js Backend
```powershell
# Terminate old processes
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue

# Start the server
$env:PATH = "D:\node js;" + $env:PATH
node f:\product\Velra-Website\backend\server.js
```

---

## 13. Production Maintenance SOP

Follow these standard operating procedures to keep the platform secure and functional:

1. **Weekly Backups:** Verify that automated daily backups are running and confirm that the backup file sizes are valid.
2. **Monthly Password Rotations:** Rotate database access passwords and generate fresh JWT secret strings using a cryptographically secure random generator:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
3. **Security Auditing:** Check the `audit_logs` database table to track admin dashboard actions:
   ```sql
   SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50;
   ```

---

## 14. Emergency Action Procedures

If the platform experiences a critical failure, follow these steps:

### Scenario A: Unauthorized Admin Access Detected
1. Stop the Node.js application server immediately to prevent further unauthorized database actions:
   ```powershell
   Stop-Process -Name "node" -Force
   ```
2. Change the Database Password in PostgreSQL:
   ```sql
   ALTER USER postgres WITH PASSWORD 'NewStrongPassword123';
   ```
3. Generate a new `JWT_SECRET` string.
4. Update the variables in your production environment config.
5. Re-run backend server applications.

### Scenario B: Database File Corruption
1. Stop the application server process.
2. Locate the most recent backup dump file in your backups directory.
3. Follow the [Database Restoration Procedures](#10-database-restoration-procedures) to restore the backup.
4. Verify the database tables before restarting the server.

---
*End of Confidential Document. Velra Admin Handbook.*
