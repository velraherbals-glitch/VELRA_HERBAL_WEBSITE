# Frontend Integration Guide (PostgreSQL Migration)

We have successfully migrated the Velra Herbal frontend from a browser-bound `localStorage` database to a production-grade PostgreSQL backend.

---

## What Changed?

1. **State Persistence Removal**:
   The keys `velra_orders` and `velra_latest_order_id` in `localStorage` have been replaced by API calls to the PostgreSQL backend. The browser now acts as a client that fetches and posts data dynamically.

2. **Integration Endpoint**:
   All checkout, confirmation, and invoice requests are sent to the local Express server at:
   `http://localhost:5000`

---

## API Endpoints Linked to Frontend

### 1. Order Placement (Checkout Flow)
- **Endpoint**: `POST /api/v1/orders`
- **Logic**:
  - **COD**: The order is placed directly. On success, the shopping cart is cleared from `localStorage` (`velra_cart`) and the page redirects to `confirmation.html?orderId=VRXXXXXX`.
  - **Razorpay**:
    1. The frontend places the order with `paymentMethod: "Razorpay"` and `paymentStatus: "Pending"`.
    2. The backend responds with a detailed order object.
    3. The frontend triggers a `POST` request to `/api/v1/payment/create-order` to generate a Razorpay order ID (`rzp_order_...`).
    4. The simulated Razorpay NetBanking modal is displayed with the correct payable amount.
    5. On clicking payment, the frontend triggers `POST /api/v1/payment/verify` to verify the payment signature.
    6. If the signature is verified, the order is marked `Paid` in PostgreSQL, the cart is cleared, and the page redirects to the confirmation page.

### 2. Order Confirmation Hydration
- **Endpoint**: `GET /api/v1/orders/:orderId`
- **Logic**:
  - Reads `orderId` from the URL search query parameters (e.g. `?orderId=VR123456`).
  - Fetches order and customer details from the PostgreSQL database.
  - Dynamically renders the success checklist card with order dates, payment statuses, and shipping addresses.

### 3. Invoice Hydration
- **Endpoint**: `GET /api/v1/invoices/:orderId`
- **Logic**:
  - Reads `orderId` from the URL parameters.
  - Fetches the invoice from PostgreSQL.
  - Populates the invoice table rows, recomputes the subtotal, shipping charge, and grand total.
  - Displays the corresponding watermarks (`PAID` vs `COD PENDING`) based on the database state.

---

## Testing the Flow Locally

1. Start the backend:
   ```bash
   cd backend
   npm run dev
   ```
2. Start the frontend server (if running via `http-server` or VS Code Live Server):
   Ensure it runs on `http://localhost:8080` (or update `CORS_ORIGIN` in the backend `.env` file if using a different port).
3. Open `index.html` in your browser.
4. Add items to the cart and proceed to checkout.
5. Fill in the required fields and submit the form.
6. Verify that:
   - For COD: You are redirected to `confirmation.html` and the details match PostgreSQL.
   - For Razorpay: The simulated payment completes, signature is verified by the backend, and you are redirected to `confirmation.html`.
   - The invoice details load correctly and match the database entries.
