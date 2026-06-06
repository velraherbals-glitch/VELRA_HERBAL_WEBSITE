const Razorpay = require('razorpay');
require('dotenv').config();

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

let razorpay = null;

try {
  if (razorpayKeyId && razorpayKeySecret) {
    razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });
  } else {
    console.warn('Razorpay keys not fully configured in environment. Payment creation will use mock operations.');
  }
} catch (error) {
  console.error('Error initializing Razorpay SDK:', error);
}

module.exports = razorpay;
