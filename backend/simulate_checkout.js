const { Client } = require('pg');
require('dotenv').config({ path: './.env' });

const API_BASE = 'http://localhost:5000';

async function runSimulation() {
  console.log('🚀 STARTING END-TO-END VELRA HERBAL CHECKOUT SIMULATION');

  const orderPayload = {
    customer: {
      name: 'Pooja Iyer',
      email: 'pooja.iyer@example.com',
      phone: '+91 9876543210',
      address: 'Apt 4B, Green Meadows, Adyar, Chennai, Tamil Nadu - 600020',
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
      },
      {
        id: 'hair-care',
        name: 'Velra Hair Care Pack',
        quantity: 1,
        price: 79.00,
        weight: '25g',
        isCombo: false
      }
    ],
    subtotal: 217.00,
    shipping: 40.00, // Subtotal under 499, shipping applies
    total: 257.00,
    paymentMethod: 'Razorpay'
  };

  try {
    // 1. Create order via POST /api/v1/orders
    console.log('\n--- 1. POSTing order to backend API ---');
    const orderRes = await fetch(`${API_BASE}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });
    const orderData = await orderRes.json();
    console.log('POST Response Status:', orderRes.status);
    console.log('POST Response Body:', JSON.stringify(orderData, null, 2));

    if (orderData.status !== 'success') {
      throw new Error('Order creation failed');
    }

    const dbOrderId = orderData.data.order_id;
    const dbInvoiceNo = orderData.data.invoice_no;
    console.log(`✅ Order created successfully! ID: ${dbOrderId}, Invoice: ${dbInvoiceNo}`);

    // 2. Create Razorpay Payment Order via POST /api/v1/payment/create-order
    console.log('\n--- 2. Creating Razorpay payment order ---');
    const payCreateRes = await fetch(`${API_BASE}/api/v1/payment/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: dbOrderId,
        amount: orderPayload.total
      })
    });
    const payCreateData = await payCreateRes.json();
    console.log('Payment Order Response:', JSON.stringify(payCreateData, null, 2));

    if (payCreateData.status !== 'success') {
      throw new Error('Razorpay order creation failed');
    }

    const rzpOrderId = payCreateData.data.id;

    // 3. Verify Payment via POST /api/v1/payment/verify
    console.log('\n--- 3. Verifying Mock Payment ---');
    const verifyPayload = {
      orderId: dbOrderId,
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: 'pay_simulated_' + Math.floor(Math.random() * 1000000),
      razorpaySignature: 'sig_simulated_' + Math.floor(Math.random() * 1000000)
    };
    const verifyRes = await fetch(`${API_BASE}/api/v1/payment/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verifyPayload)
    });
    const verifyData = await verifyRes.json();
    console.log('Payment Verification Response:', JSON.stringify(verifyData, null, 2));

    if (verifyData.status !== 'success') {
      throw new Error('Payment verification failed');
    }
    console.log('✅ Payment verified and set to Paid successfully!');

    // 4. Query PostgreSQL database to verify records
    console.log('\n--- 4. Querying PostgreSQL Database for verification ---');
    const client = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'velra_db',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    });

    await client.connect();

    // Verify customer
    const custRes = await client.query('SELECT * FROM customers WHERE email = $1', [orderPayload.customer.email]);
    console.log('\nCustomers Row:');
    console.table(custRes.rows);

    // Verify order
    const ordRes = await client.query('SELECT * FROM orders WHERE order_id = $1', [dbOrderId]);
    console.log('\nOrders Row:');
    console.table(ordRes.rows);

    // Verify order items
    const itemsRes = await client.query('SELECT * FROM order_items WHERE order_id = $1', [ordRes.rows[0].id]);
    console.log('\nOrder Items Rows:');
    console.table(itemsRes.rows);

    // Verify inventory transaction log
    const txRes = await client.query('SELECT * FROM inventory_transactions WHERE notes LIKE $1', [`%${dbOrderId}%`]);
    console.log('\nInventory Transactions Rows:');
    console.table(txRes.rows);

    // Verify payments
    const pymRes = await client.query('SELECT * FROM payments WHERE order_id = $1', [ordRes.rows[0].id]);
    console.log('\nPayments Row:');
    console.table(pymRes.rows);

    await client.end();
    console.log('\n🎉 SIMULATION COMPLETED WITH 100% SUCCESS!');
  } catch (err) {
    console.error('❌ Simulation failed with error:', err);
  }
}

runSimulation();
