# 🍀 VELRA HERBAL PLATFORM
# Business Operations Manual

> **Document Class:** Business & Operations Guide  
> **Audience:** Business Owner, Operations Team, Future Store Managers  
> **Purpose:** Non-technical reference for running, monitoring, and growing the Velra Herbal D2C brand.  
> **Security:** Safe to share. Contains NO credentials, passwords, or technical secrets.

---

## Table of Contents
1. [Business Overview](#1-business-overview)
2. [Website Overview](#2-website-overview)
3. [Visual Customer Journey](#3-visual-customer-journey)
4. [Product Lifecycle](#4-product-lifecycle)
5. [Order Lifecycle & Visual Workflows](#5-order-lifecycle--visual-workflows)
6. [Inventory Lifecycle & Visual Flow](#6-inventory-lifecycle--visual-flow)
7. [Revenue & Financial Management](#7-revenue--financial-management)
8. [Customer Management](#8-customer-management)
9. [Operational Schedules (Daily, Weekly, Monthly)](#9-operational-schedules-daily-weekly-monthly)
10. [KPI Tracking & Business Reporting](#10-kpi-tracking--business-reporting)
11. [Analytics & Business Intelligence (BI)](#11-analytics--business-intelligence-bi)
12. [Business Decision Trees](#12-business-decision-trees)
13. [Future Growth Roadmap (Phases 2-5)](#13-future-growth-roadmap-phases-2-5)
14. [Website Pictorial Walkthrough & Screenshot Placeholders](#14-website-pictorial-walkthrough--screenshot-placeholders)

---

## 1. Business Overview

Velra Herbal is a premium direct-to-consumer (D2C) brand dedicated to handcrafted, natural beauty and wellness products. The brand specializes in traditional herbal formulations, emphasizing pure botanical ingredients, sustainable sourcing, and visible skincare results.

### Product Range
* **Face Care:** Handcrafted herbal face packs formulated for skin rejuvenation, glowing complexion, and acne control.
* **Hair Care:** Botanical hair packs targeting root strengthening, anti-dandruff, and hair fall control.
* **Combo Boxes:** Curated, gift-ready bundles pairing products for a complete herbal self-care routine.

### Business Model
* **Sales Channel:** 100% online D2C e-commerce platform via `velraherbal.com`.
* **Fulfillment:** Self-shipped or third-party logistics (3PL) from a central inventory facility.
* **Revenue Model:** High-margin retail sales with a path towards subscription bundles and wholesale integration.

---

## 2. Website Overview

The Velra Herbal e-commerce site is designed to be lightning-fast, visually premium, and highly responsive. It consists of two major sections:

### 1. Customer-Facing Storefront
* **Homepage (`index.html`):** The brand showroom featuring hero banners, bestsellers, brand value propositions, and customer testimonials.
* **Shop Page (`shop.html`):** An interactive grid listing all products, complete with search functionality and category filters (Face, Hair, Combos).
* **Product Detail Page (`product.html`):** Product-specific displays detailing descriptions, sizes/weights, pricing, stock status, and the "Add to Cart" checkout entry point.
* **Checkout Page (`checkout.html`):** A streamlined shopping cart summary combined with shipping address details and integrated payment options.
* **Confirmation Page (`confirmation.html`):** The final step showing order success, public Order ID, and printing references.
* **Invoice Page (`invoice.html`):** A customer-accessible, clean receipt designed for browser printing or saving as a PDF.
* **Contact Page (`contact.html`):** A contact form allowing users to submit inquiries regarding orders, wholesale, or support.

### 2. Admin Control Panel (`admin.html`)
* **Dashboard Overview:** Displays critical commercial health metrics (today's revenue, order counts, pending jobs, and low stock).
* **Order Management Panel:** A comprehensive ledger of all transactions with real-time status updating (Processing, Packed, Shipped, Delivered, Cancelled).
* **Inventory Control Panel:** Quick-glance stock numbers with warnings for items that require immediate restocking.
* **Customer Registry:** Lists all users who have registered or completed checkout, tracking total orders and customer lifespans.

---

## 3. Visual Customer Journey

This map represents the standard customer experience from brand landing to final receipt.

```
+---------------------------------------------------------+
|                    1. BRAND LANDING                     |
|           Home Page (index.html) - Hero banner          |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                  2. CATALOG BROWSING                    |
|           Shop Page (shop.html) - Filter / Search       |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                   3. PRODUCT REVIEW                     |
|      Product Page (product.html) - Read details / weight |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                   4. CART COLLECTION                    |
|     Cart Drawer - Adjust quantities / Subtotal preview  |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                   5. CHECKOUT INFORMATION               |
|      Checkout Page (checkout.html) - Name, Address, Tel |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                  6. PAYMENT TRANSACTION                 |
|      Razorpay Gateway Modal  OR  Cash on Delivery       |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                   7. ORDER CONFIRMATION                 |
| Confirmation Page (confirmation.html) - Prints Order ID |
+---------------------------------------------------------+
                            │
                            ▼
+---------------------------------------------------------+
|                   8. RECEIPT GENERATION                 |
|     Invoice Page (invoice.html) - Save as PDF / Print   |
+---------------------------------------------------------+
```

---

## 4. Product Lifecycle

Managing your product catalog is essential for matching demand with sales. The lifecycle of a product contains three major phases:

### Phase 1: Creation and Sourcing
1. **R&D and Sourcing:** Formulating new blends, acquiring organic components, and packaging materials.
2. **Setup in System:** Adding details to the catalog. Each product requires a unique SKU (Stock Keeping Unit), Price (INR), Weight (e.g., `25g`), and Category (`face`, `hair`, or `combo`).
3. **Initial Socking:** The technical team inserts the product into the inventory ledger.

### Phase 2: Active Sales
* **Listing:** The product is automatically loaded to `shop.html` with an `active` status.
* **Customer Interaction:** Stock is decremented in real-time as users complete checkouts.

### Phase 3: Out-of-Stock and Archiving
* **Depletion:** When stock hits `0`, the status changes automatically to `out_of_stock`. The storefront prevents users from adding it to their carts.
* **Archiving (Optional):** If a product is discontinued, the status is set to `inactive`. It remains in the database for historical sales reporting but is hidden from public views.

---

## 5. Order Lifecycle & Visual Workflows

Every transaction transitions through structured operational states to ensure shipping accuracy.

### Visual Order Workflow

```
       [ Customer Checkout ]
                 │
                 ▼
          ( Create Order )
                 │
                 ├──► Payment: COD  ──► [ PENDING PAYMENT ]
                 │                          │ (On Dispatch/Delivery)
                 │                          ▼
                 └──► Payment: Online ─► ( Razorpay Modal )
                                            │
                                            ├──► Failed ──► [ FAILED / CANCELLED ]
                                            │
                                            └──► Success ──► [ PAID ]
                                                               │
                                                               ▼
                                                       [ PROCESSING ]
                                                    (Pack/Invoice Print)
                                                               │
                                                               ▼
                                                         [ SHIPPED ]
                                                      (Add Tracking #)
                                                               │
                                                               ▼
                                                        [ DELIVERED ]
                                                     (Order Completed)
```

### Stage Definitions and Actions Required
1. **Pending Payment:** Used for Cash on Delivery orders before shipping, or online payments that are initialized but not yet finalized.
2. **Paid:** The gateway has authorized and captured funds. Order is ready to print.
3. **Processing:** The fulfillment center prints the invoice, packages the fresh herbal powder, and applies shipping labels.
4. **Shipped:** The parcel is handed over to the courier (e.g., Delhivery, BlueDart). The operator enters tracking information.
5. **Delivered:** The courier confirms drop-off. Customer feedback cycle begins.
6. **Cancelled:** Used if the payment fails, the items are out of stock, or the user requests a refund before shipping.

---

## 6. Inventory Lifecycle & Visual Flow

Inventory control keeps operations running smoothly. Stock decreases automatically upon checkouts and increases when restocking occurs.

### Visual Inventory Flow

```
             +--------------------------+
             |      Initial Stock       |
             |  (e.g., 100 Glow Packs)  |
             +--------------------------+
                           │
                           ▼
             +--------------------------+
             |    Customer Purchase     |
             |   (Real-time Checkout)   |
             +--------------------------+
                           │
                           ▼
             +--------------------------+
             |   Inventory Deduction    |
             |  (Trigger subtracts Qty) |
             +--------------------------+
                           │
                           ▼
             +--------------------------+
             |    Low Stock Trigger     |
             |    (Stock falls <= 15)   |
             +--------------------------+
                           ├──────────────────────────┐
                           ▼                          ▼
             +--------------------------+  +--------------------------+
             |     Low Stock Alert      |  |  Out of Stock Auto-block |
             |  (Admin Panel Warning)   |  |   (Cart button disabled) |
             +--------------------------+  +--------------------------+
                           │
                           ▼
             +--------------------------+
             |     Reorder Request      |
             |  (Procure fresh herbs)   |
             +--------------------------+
                           │
                           ▼
             +--------------------------+
             |      Purchase Add        |
             |  (Update stock quantity) |
             +--------------------------+
```

### Standard Restocking Operating Procedure (SOP)
1. **Daily Alert Monitoring:** Check the "Low Stock" widget on the Admin Dashboard daily.
2. **Reorder Thresholds:** Initiate production when stock falls to **15 units** to account for herb curing and packaging.
3. **Database Insertion:** Once new inventory arrives at the warehouse, request the Administrator to register a `purchase` transaction. The storefront updates immediately.

---

## 7. Revenue & Financial Management

### 1. Payment Methods
* **Razorpay Gateway:** Funds are captured instantly online and settled to the business bank account within 2-3 business days.
* **Cash on Delivery (COD):** The delivery partner collects cash at the customer's doorstep. Settlements are disbursed weekly after deducting delivery fees.

### 2. Refund and Dispute Policies
* **Online Payments:** In case of cancellations, refunds can be processed directly inside the Razorpay Dashboard.
* **COD Payments:** Refunds must be processed via bank transfer after verifying customer banking details.

### 3. Financial Reconciliation
* **Monthly Audit:** Match the revenue shown on the Admin Dashboard against bank settlements and COD carrier statements to detect payment discrepancies.

---

## 8. Customer Management

### 1. Customer Communication Rules
* **Order Confirmation:** Customers receive their order ID via screen details. Future integrations will send instant confirmation emails.
* **Support Response Time:** Ensure all contact inquiries submitted through `contact.html` are answered within 24 business hours.

### 2. Segmenting Your Customers
* **First-Time Buyers:** Customers placing their first purchase. Focus on providing brochures and instructions.
* **Repeat Buyers:** Loyal brand promoters. Offer discount cards or priority access to new stock.

---

## 9. Operational Schedules (Daily, Weekly, Monthly)

| Routine | Tasks | Expected Outcome |
|---|---|---|
| **Daily Operations** | 1. Open Admin Dashboard at 9:00 AM.<br>2. Filter orders by `Paid` or `Processing` status.<br>3. Print invoices for new orders.<br>4. Package herbal blends.<br>5. Call courier partners for pickup.<br>6. Answer new messages from the Contact form. | Outbound orders dispatched within 24 hours. Customer inquiries resolved. |
| **Weekly Operations** | 1. Review all COD orders; verify delivery statuses with carriers.<br>2. Check for low stock items.<br>3. Verify that the Administrator has taken a weekly database backup. | Stock levels adjusted. COD collections reconciled. Safe backups verified. |
| **Monthly Operations** | 1. Review monthly revenue metrics.<br>2. Identify the top 3 best-selling SKUs.<br>3. Run repeat buyer audit.<br>4. Procure next month's packaging and raw ingredients based on sales volume. | Supply chain aligned. Growth insights recorded. Financial audits complete. |

---

## 10. KPI Tracking & Business Reporting

Keep track of these Key Performance Indicators (KPIs) to measure business health:

1. **Monthly Revenue:** Total INR value of paid, delivered, and processing orders (excluding cancelled/failed orders).
2. **Average Order Value (AOV):** Total Revenue divided by the number of orders. Target: **INR 350+**.
3. **Repeat Purchase Rate:** Percentage of customers who have bought more than once. Target: **25%**.
4. **Stock Turn Rate:** Speed at which inventory is sold and replaced.

### Monthly Report Template
To prepare monthly reviews, use this template:
* **Reporting Period:** [Month, Year]
* **Total Gross Sales:** ₹[Amount]
* **Orders Shipped:** [Count]
* **Top Selling SKU:** [SKU Name] ([Units Sold])
* **Low Stock Items:** [SKU List]
* **Customer Support Inquiries Resolved:** [Count]

---

## 11. Analytics & Business Intelligence (BI)

Use customer purchase behavior to drive business decisions:

* **Basket Analysis:** Analyze which products are commonly purchased together (e.g., Face pack + Hair pack). Use these insights to create high-margin combo boxes.
* **Geographic Trends:** Track which states (e.g., Tamil Nadu, Karnataka) generate the most sales. Direct your social media marketing budget to these high-performing regions.
* **Seasonality Factors:** Natural cosmetics see demand surges before major festival seasons (e.g., Diwali). Plan inventory production cycles 30 days ahead of major holidays.

---

## 12. Business Decision Trees

These decision flowcharts help diagnose business challenges.

### Revenue Drops Decision Tree
```
                         [ Revenue Drops ]
                                │
                                ▼
                       Is Traffic Decreased?
                                ├──► YES ──► Check marketing channels, social ads,
                                │            or site speed.
                                │
                                └──► NO ───► Is Conversion Rate Down?
                                                ├──► YES ──► Check product pricing,
                                                │            shipping fees, checkout
                                                │            errors, or checkout speed.
                                                │
                                                └──► NO ───► Check Inventory. Are your
                                                             bestsellers out of stock?
```

### High COD Return Rates Tree
```
                     [ COD Returns Are Too High ]
                                  │
                                  ▼
                     Are Deliveries Delayed?
                                  ├──► YES ──► Switch courier partners or optimize
                                  │            packaging dispatch times.
                                  │
                                  └──► NO ───► Is Address Verification Poor?
                                                  ├──► YES ──► Call COD customers to confirm
                                                  │            address before shipping.
                                                  │
                                                  └──► NO ───► Package damaged? Re-evaluate
                                                               packaging quality.
```

---

## 13. Future Growth Roadmap (Phases 2-5)

Plan ahead for technical enhancements:

```
+---------------------------------------------------------------------------------+
|                                 PHASE 2: TRUST                                  |
|  * Automated Email Alerts (SMTP)         * Automated SEO Metadata               |
|  * Customer Review Form on Product Page  * Initial Analytics Dashboard          |
+---------------------------------------------------------------------------------+
                                         │
                                         ▼
+---------------------------------------------------------------------------------+
|                                PHASE 3: RETENTION                               |
|  * Coupon & Discount Engine              * Referral Program Integration         |
|  * WhatsApp Order & Tracking Updates    * COD Address Auto-validation          |
+---------------------------------------------------------------------------------+
                                         │
                                         ▼
+---------------------------------------------------------------------------------+
|                                 PHASE 4: SCALE                                  |
|  * Customer Loyalty/Points Program       * Subscription/Replenishment Orders    |
|  * Native Mobile Application (iOS/Android) for instant repeat ordering          |
+---------------------------------------------------------------------------------+
                                         │
                                         ▼
+---------------------------------------------------------------------------------+
|                               PHASE 5: ENTERPRISE                               |
|  * Multi-Vendor Marketplace              * AI Personalized Recommendations      |
|  * Predictive Inventory Reordering      * Wholesale Merchant Portal            |
+---------------------------------------------------------------------------------+
```

---

## 14. Website Pictorial Walkthrough & Screenshot Placeholders

*When taking screenshots, ensure the browser toolbar is hidden and the page is fully loaded.*

### 1. Storefront Homepage (`index.html`)
* **Visual Target:** Capture the Hero section with the brand banner and dynamic Bestseller grid.
* **Placeholder:**  
  `![Homepage Screenshot Placeholder](docs/screenshots/homepage.png)`

### 2. Shop Listing Grid (`shop.html`)
* **Visual Target:** Capture the interactive product filter buttons and search input field.
* **Placeholder:**  
  `![Shop Grid Screenshot Placeholder](docs/screenshots/shop_grid.png)`

### 3. Product Page Details (`product.html`)
* **Visual Target:** Capture product photos, price text, weight badge, and the "Add to Cart" button.
* **Placeholder:**  
  `![Product Detail Screenshot Placeholder](docs/screenshots/product_detail.png)`

### 4. Cart Drawer Overlay
* **Visual Target:** Capture the slide-out shopping cart showing current list items, subtotals, and shipping costs.
* **Placeholder:**  
  `![Cart Drawer Screenshot Placeholder](docs/screenshots/cart_drawer.png)`

### 5. Checkout Details Form (`checkout.html`)
* **Visual Target:** Capture the checkout layout containing contact detail forms and payment options.
* **Placeholder:**  
  `![Checkout Form Screenshot Placeholder](docs/screenshots/checkout_form.png)`

### 6. Order Success Page (`confirmation.html`)
* **Visual Target:** Capture the green check success card showing the Order ID (e.g. `VR628943`).
* **Placeholder:**  
  `![Confirmation Page Screenshot Placeholder](docs/screenshots/confirmation_page.png)`

### 7. Invoice Viewer (`invoice.html`)
* **Visual Target:** Capture the print-friendly corporate invoice format detailing billing lines.
* **Placeholder:**  
  `![Invoice Screenshot Placeholder](docs/screenshots/invoice.png)`

### 8. Admin Dashboard Home (`admin.html`)
* **Visual Target:** Capture stats widgets showing today's revenue, order lists, and low stock warnings.
* **Placeholder:**  
  `![Admin Dashboard Screenshot Placeholder](docs/screenshots/admin_dashboard.png)`

---
*End of Document. Velra Herbal Platform Business Operations Manual.*
