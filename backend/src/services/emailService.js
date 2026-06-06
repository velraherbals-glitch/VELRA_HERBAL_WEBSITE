const nodemailer = require('nodemailer');
require('dotenv').config();

/**
 * Velra Email Service
 * Reads SMTP configuration dynamically from the settings table (via settingsService).
 * Falls back to environment variables if settings are not configured.
 */
class EmailService {
  /**
   * Creates a transporter by resolving settings from the DB.
   * Returns null if SMTP is not configured (graceful no-op mode).
   */
  async _getTransporter() {
    try {
      // Lazy-require to avoid circular dependency issues at boot
      const settingsService = require('./settingsService');
      const cfg = await settingsService.getSettings();

      const smtpHost = cfg.smtp_host || process.env.SMTP_HOST || null;
      const smtpPort = parseInt(cfg.smtp_port || process.env.SMTP_PORT || '587');
      const smtpUser = cfg.smtp_user || process.env.SMTP_USER || null;
      const smtpPass = cfg.smtp_pass || process.env.SMTP_PASS || null;

      if (!smtpHost || !smtpUser || !smtpPass) {
        console.warn('[EmailService] SMTP not configured — email sending is disabled.');
        return null;
      }

      return nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465, // true for port 465, false for 587/TLS
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false, // Allow self-signed certs in dev
        },
      });
    } catch (err) {
      console.error('[EmailService] Failed to build transporter:', err.message);
      return null;
    }
  }

  /**
   * Resolve the "from" address from settings or env.
   */
  async _getFromAddress() {
    try {
      const settingsService = require('./settingsService');
      const cfg = await settingsService.getSettings();
      const companyName = cfg.company_name || 'Velra Herbal';
      const fromEmail = cfg.smtp_from || process.env.SMTP_FROM || cfg.smtp_user || process.env.SMTP_USER;
      return `"${companyName}" <${fromEmail}>`;
    } catch {
      return `"Velra Herbal" <noreply@velra.in>`;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // HTML Email Templates
  // ─────────────────────────────────────────────────────────────────────────────

  _buildVerificationEmailHTML(customer, verifyLink) {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Verify Your Velra Herbal Account</title></head>
<body style="margin:0; padding:0; background:#f5f2ec; font-family: 'Georgia', serif;">
  <table width="100%" style="padding: 40px 0;"><tr><td align="center">
    <table width="560" style="background:#fff; border-radius:12px; overflow:hidden; max-width:560px; box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <tr>
        <td style="background: linear-gradient(135deg, #2d5a27, #4a8c3f); padding:40px; text-align:center;">
          <h1 style="margin:0; color:#fff; font-size:26px; font-weight:400; letter-spacing:3px;">VELRA HERBAL</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:40px; text-align:center;">
          <h2 style="margin:0 0 16px; color:#2d5a27; font-size:22px;">Welcome, ${customer.name}!</h2>
          <p style="margin:0 0 24px; color:#555; font-size:15px; line-height:1.7;">Thank you for registering with Velra Herbal. Please verify your email address to complete your registration and unlock your customer dashboard.</p>
          <a href="${verifyLink}" style="display:inline-block; background:linear-gradient(135deg, #2d5a27, #4a8c3f); color:#fff; text-decoration:none; padding:14px 36px; border-radius:50px; font-size:14px; font-weight:600; letter-spacing:1px;">Verify My Email →</a>
          <p style="margin:24px 0 0; color:#c0392b; font-size:13px; font-weight:600;">⏰ Note: This verification link is valid for 24 hours.</p>
          <p style="margin:16px 0 0; color:#888; font-size:12px;">If the button above does not work, copy and paste this URL into your browser:</p>
          <p style="margin:8px 0 0; color:#2d5a27; font-size:12px; font-family:monospace; word-break:break-all;">${verifyLink}</p>
        </td>
      </tr>
      <tr>
        <td style="background:#f5f2ec; padding:24px; text-align:center; border-top:1px solid #e8e4d9;">
          <p style="margin:0 0 8px; font-size:12px; color:#6b7565;">Need assistance? Contact us at support@velra.in or reply to this email.</p>
          <p style="margin:0; font-size:11px; color:#9ea99a;">© ${new Date().getFullYear()} Velra Herbal. All rights reserved. Crafted with 🌿</p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  }

  _buildPasswordResetEmailHTML(customer, resetLink) {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Reset Your Password — Velra</title></head>
<body style="margin:0; padding:0; background:#f5f2ec; font-family: 'Georgia', serif;">
  <table width="100%" style="padding: 40px 0;"><tr><td align="center">
    <table width="560" style="background:#fff; border-radius:12px; overflow:hidden; max-width:560px; box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <tr>
        <td style="background: linear-gradient(135deg, #2d5a27, #4a8c3f); padding:40px; text-align:center;">
          <h1 style="margin:0; color:#fff; font-size:26px; font-weight:400; letter-spacing:3px;">VELRA HERBAL</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:40px; text-align:center;">
          <h2 style="margin:0 0 16px; color:#2d5a27; font-size:22px;">Password Reset Request</h2>
          <p style="margin:0 0 24px; color:#555; font-size:15px; line-height:1.7;">Hello ${customer.name}, you requested a password reset for your Velra account. Click the button below to secure a new password. This link is valid for 1 hour.</p>
          <a href="${resetLink}" style="display:inline-block; background:linear-gradient(135deg, #2d5a27, #4a8c3f); color:#fff; text-decoration:none; padding:14px 36px; border-radius:50px; font-size:14px; font-weight:600; letter-spacing:1px;">Reset My Password →</a>
          <p style="margin:24px 0 0; color:#888; font-size:12px;">If you did not request this, you can safely ignore this email.</p>
          <p style="margin:8px 0 0; color:#2d5a27; font-size:12px; font-family:monospace; word-break:break-all;">${resetLink}</p>
        </td>
      </tr>
      <tr>
        <td style="background:#f5f2ec; padding:20px; text-align:center; border-top:1px solid #e8e4d9;">
          <p style="margin:0; font-size:11px; color:#9ea99a;">© ${new Date().getFullYear()} Velra Herbal. All rights reserved. Crafted with 🌿</p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  }

  _buildShippingUpdateHTML(order) {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Your Order Has Shipped — Velra</title></head>
<body style="margin:0; padding:0; background:#f5f2ec; font-family: 'Georgia', serif;">
  <table width="100%" style="padding: 40px 0;"><tr><td align="center">
    <table width="560" style="background:#fff; border-radius:12px; overflow:hidden; max-width:560px; box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <tr>
        <td style="background: linear-gradient(135deg, #2d5a27, #4a8c3f); padding:40px; text-align:center;">
          <h1 style="margin:0; color:#fff; font-size:26px; font-weight:400; letter-spacing:3px;">VELRA HERBAL</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:40px; text-align:center;">
          <h2 style="margin:0 0 16px; color:#2d5a27; font-size:22px;">Your Order is on its Way! 🚚</h2>
          <p style="margin:0 0 24px; color:#555; font-size:15px; line-height:1.7;">Good news, <strong>${order.customer_name || 'Customer'}</strong>! Your order <strong>${order.order_id}</strong> has been shipped and will be delivered shortly.</p>
          <div style="margin:20px 0; padding:15px; background:#f9f7f2; border:1px solid #e8e4d9; border-radius:6px; text-align:left;">
            <p style="margin:0 0 6px; font-size:13px; color:#555;">📍 <strong>Delivery Address:</strong></p>
            <p style="margin:0; font-size:13px; color:#333;">${order.customer_address}</p>
          </div>
          <a href="https://velra.in/confirmation.html?orderId=${order.order_id}" style="display:inline-block; background:linear-gradient(135deg, #2d5a27, #4a8c3f); color:#fff; text-decoration:none; padding:14px 36px; border-radius:50px; font-size:14px; font-weight:600; letter-spacing:1px;">Track Package →</a>
        </td>
      </tr>
      <tr>
        <td style="background:#f5f2ec; padding:20px; text-align:center; border-top:1px solid #e8e4d9;">
          <p style="margin:0; font-size:11px; color:#9ea99a;">© ${new Date().getFullYear()} Velra Herbal. All rights reserved. Crafted with 🌿</p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  }

  _buildRefundNotificationHTML(order) {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Refund Notification — Velra</title></head>
<body style="margin:0; padding:0; background:#f5f2ec; font-family: 'Georgia', serif;">
  <table width="100%" style="padding: 40px 0;"><tr><td align="center">
    <table width="560" style="background:#fff; border-radius:12px; overflow:hidden; max-width:560px; box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <tr>
        <td style="background: linear-gradient(135deg, #2d5a27, #4a8c3f); padding:40px; text-align:center;">
          <h1 style="margin:0; color:#fff; font-size:26px; font-weight:400; letter-spacing:3px;">VELRA HERBAL</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:40px; text-align:center;">
          <h2 style="margin:0 0 16px; color:#c0392b; font-size:22px;">Refund Processed</h2>
          <p style="margin:0 0 24px; color:#555; font-size:15px; line-height:1.7;">Hello <strong>${order.customer_name || 'Customer'}</strong>, your refund for order <strong>${order.order_id}</strong> has been successfully processed.</p>
          <div style="margin:20px 0; padding:15px; background:#f9f7f2; border:1px solid #e8e4d9; border-radius:6px; text-align:left;">
            <p style="margin:0 0 6px; font-size:13px; color:#555;">💰 <strong>Refund Details:</strong></p>
            <p style="margin:0 0 4px; font-size:13px; color:#333;">Order ID: ${order.order_id}</p>
            <p style="margin:0; font-size:13px; color:#333;">Amount: <strong>₹${parseFloat(order.total).toFixed(2)}</strong></p>
          </div>
          <p style="margin:0; color:#6b7565; font-size:13px;">The amount will reflect in your account within 5-7 working days depending on your bank.</p>
        </td>
      </tr>
      <tr>
        <td style="background:#f5f2ec; padding:20px; text-align:center; border-top:1px solid #e8e4d9;">
          <p style="margin:0; font-size:11px; color:#9ea99a;">© ${new Date().getFullYear()} Velra Herbal. All rights reserved. Crafted with 🌿</p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  }

  _buildOrderConfirmationHTML(order) {
    const itemsHTML = (order.items || []).map(item => {
      const price = parseFloat(item.unit_price || item.price || 0);
      const qty = parseInt(item.quantity || 1);
      return `
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 14px; color: #3a3a3a;">${item.product_name}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 14px; color: #3a3a3a; text-align: center;">${item.weight || '25g'}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 14px; color: #3a3a3a; text-align: center;">${qty}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 14px; font-weight: 600; text-align: right;">₹${(price * qty).toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const customerName = order.customer_name || (order.customer && order.customer.name) || 'Valued Customer';
    const customerAddress = order.customer_address || (order.customer && order.customer.address) || '';
    const orderId = order.order_id || '';
    const invoiceNo = order.invoice_no || '';
    const paymentMethod = order.payment_method || '';
    const subtotal = parseFloat(order.subtotal || 0).toFixed(2);
    const shipping = parseFloat(order.shipping || 0).toFixed(2);
    const total = parseFloat(order.total || 0).toFixed(2);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmed — Velra Herbal</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f2ec; font-family: 'Georgia', serif;">
  <table role="presentation" width="100%" style="background-color: #f5f2ec; padding: 40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); max-width: 600px;">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #2d5a27 0%, #4a8c3f 100%); padding: 40px 40px 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 28px; color: #ffffff; letter-spacing: 3px; font-weight: 400;">VELRA</h1>
              <p style="margin: 4px 0 0; font-size: 11px; color: #a8d5a0; letter-spacing: 4px; text-transform: uppercase;">Herbal Wellness</p>
              <div style="width: 50px; height: 2px; background: #a8d5a0; margin: 20px auto 0;"></div>
            </td>
          </tr>

          <!-- Hero -->
          <tr>
            <td style="background-color: #f9f7f2; padding: 36px 40px; text-align: center; border-bottom: 2px solid #e8e4d9;">
              <div style="font-size: 44px; margin-bottom: 12px;">🌿</div>
              <h2 style="margin: 0 0 8px; font-size: 22px; color: #2d5a27; font-weight: 600;">Order Confirmed!</h2>
              <p style="margin: 0; font-size: 14px; color: #6b7565;">Thank you, <strong>${customerName}</strong>. Your order has been received and is being prepared with care.</p>
            </td>
          </tr>

          <!-- Order Info -->
          <tr>
            <td style="padding: 28px 40px;">
              <table role="presentation" width="100%">
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7565;">Order ID</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 700; color: #2d5a27; text-align: right; font-family: monospace;">${orderId}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7565;">Invoice No</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #3a3a3a; text-align: right; font-family: monospace;">${invoiceNo}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7565;">Payment Method</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #3a3a3a; text-align: right;">${paymentMethod}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7565;">Delivery To</td>
                  <td style="padding: 6px 0; font-size: 13px; color: #3a3a3a; text-align: right;">${customerAddress}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr><td style="padding: 0 40px;"><div style="border-top: 1px solid #e8e4d9;"></div></td></tr>

          <!-- Items Table -->
          <tr>
            <td style="padding: 28px 40px;">
              <h3 style="margin: 0 0 16px; font-size: 14px; letter-spacing: 2px; color: #2d5a27; text-transform: uppercase; font-weight: 600;">Your Order</h3>
              <table role="presentation" width="100%" style="border-collapse: collapse;">
                <thead>
                  <tr style="background-color: #f5f2ec;">
                    <th style="padding: 10px 16px; text-align: left; font-size: 12px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase; font-weight: 600;">Product</th>
                    <th style="padding: 10px 16px; text-align: center; font-size: 12px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase; font-weight: 600;">Size</th>
                    <th style="padding: 10px 16px; text-align: center; font-size: 12px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase; font-weight: 600;">Qty</th>
                    <th style="padding: 10px 16px; text-align: right; font-size: 12px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase; font-weight: 600;">Total</th>
                  </tr>
                </thead>
                <tbody>${itemsHTML}</tbody>
              </table>

              <!-- Totals -->
              <table role="presentation" width="100%" style="margin-top: 20px;">
                <tr>
                  <td style="font-size: 13px; color: #6b7565; padding: 4px 0;">Subtotal</td>
                  <td style="font-size: 13px; color: #3a3a3a; text-align: right; padding: 4px 0;">₹${subtotal}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #6b7565; padding: 4px 0;">Shipping</td>
                  <td style="font-size: 13px; color: #3a3a3a; text-align: right; padding: 4px 0;">${parseFloat(shipping) === 0 ? 'Free' : '₹' + shipping}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 10px 0 0;"><div style="border-top: 2px solid #2d5a27;"></div></td>
                </tr>
                <tr>
                  <td style="font-size: 16px; font-weight: 700; color: #2d5a27; padding: 8px 0 0;">Grand Total</td>
                  <td style="font-size: 16px; font-weight: 700; color: #2d5a27; text-align: right; padding: 8px 0 0;">₹${total}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 36px; text-align: center;">
              <a href="https://velra.in/confirmation.html?orderId=${orderId}" style="display: inline-block; background: linear-gradient(135deg, #2d5a27, #4a8c3f); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 50px; font-size: 14px; font-weight: 600; letter-spacing: 1px;">Track Your Order →</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f5f2ec; padding: 28px 40px; text-align: center; border-top: 1px solid #e8e4d9;">
              <p style="margin: 0 0 8px; font-size: 12px; color: #6b7565;">Need help? Reply to this email or contact us at support@velra.in</p>
              <p style="margin: 0; font-size: 11px; color: #9ea99a;">© ${new Date().getFullYear()} Velra Herbal. All rights reserved. Crafted with 🌿</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  _buildInvoiceHTML(order) {
    const itemsHTML = (order.items || []).map(item => {
      const price = parseFloat(item.unit_price || item.price || 0);
      const qty = parseInt(item.quantity || 1);
      return `
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 13px;">${item.product_name}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 13px; text-align: center;">${item.weight || '25g'}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 13px; text-align: center;">₹${price.toFixed(2)}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 13px; text-align: center;">${qty}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e8e4d9; font-size: 13px; font-weight: 600; text-align: right;">₹${(price * qty).toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const issueDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${order.invoice_no}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f2ec; font-family: 'Georgia', serif;">
  <table role="presentation" width="100%" style="background-color: #f5f2ec; padding: 40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); max-width: 600px;">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #2d5a27 0%, #4a8c3f 100%); padding: 32px 40px;">
              <table role="presentation" width="100%">
                <tr>
                  <td>
                    <h1 style="margin: 0; font-size: 24px; color: #ffffff; letter-spacing: 3px; font-weight: 400;">VELRA</h1>
                    <p style="margin: 2px 0 0; font-size: 10px; color: #a8d5a0; letter-spacing: 4px; text-transform: uppercase;">Herbal Wellness</p>
                  </td>
                  <td style="text-align: right;">
                    <p style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: 1px;">INVOICE</p>
                    <p style="margin: 4px 0 0; font-size: 12px; color: #a8d5a0; font-family: monospace;">${order.invoice_no}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Invoice Meta -->
          <tr>
            <td style="padding: 28px 40px; border-bottom: 1px solid #e8e4d9;">
              <table role="presentation" width="100%">
                <tr>
                  <td style="vertical-align: top; width: 50%;">
                    <p style="margin: 0 0 4px; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6b7565;">Billed To</p>
                    <p style="margin: 0; font-size: 14px; font-weight: 600; color: #2d5a27;">${order.customer_name || 'Guest Customer'}</p>
                    <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">${order.customer_email || ''}</p>
                    <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">${order.customer_phone || ''}</p>
                    <p style="margin: 4px 0 0; font-size: 12px; color: #6b7565;">${order.customer_address || ''}</p>
                  </td>
                  <td style="vertical-align: top; text-align: right;">
                    <p style="margin: 0 0 4px; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6b7565;">Invoice Details</p>
                    <p style="margin: 0; font-size: 13px; color: #3a3a3a;">Date: ${issueDate}</p>
                    <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">Order: <strong>${order.order_id}</strong></p>
                    <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">Payment: ${order.payment_method}</p>
                    <p style="margin: 4px 0 0; font-size: 13px; color: #3a3a3a;">Status: <strong style="color: #2d5a27;">${order.payment_status}</strong></p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items -->
          <tr>
            <td style="padding: 28px 40px 0;">
              <table role="presentation" width="100%" style="border-collapse: collapse;">
                <thead>
                  <tr style="background-color: #f5f2ec;">
                    <th style="padding: 10px 16px; text-align: left; font-size: 11px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase;">Product</th>
                    <th style="padding: 10px 16px; text-align: center; font-size: 11px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase;">Size</th>
                    <th style="padding: 10px 16px; text-align: center; font-size: 11px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase;">Unit Price</th>
                    <th style="padding: 10px 16px; text-align: center; font-size: 11px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase;">Qty</th>
                    <th style="padding: 10px 16px; text-align: right; font-size: 11px; letter-spacing: 1px; color: #6b7565; text-transform: uppercase;">Amount</th>
                  </tr>
                </thead>
                <tbody>${itemsHTML}</tbody>
              </table>
            </td>
          </tr>

          <!-- Totals -->
          <tr>
            <td style="padding: 20px 40px 36px;">
              <table role="presentation" style="margin-left: auto; width: 220px;">
                <tr>
                  <td style="font-size: 13px; color: #6b7565; padding: 4px 0;">Subtotal</td>
                  <td style="font-size: 13px; color: #3a3a3a; text-align: right; padding: 4px 0;">₹${parseFloat(order.subtotal || 0).toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="font-size: 13px; color: #6b7565; padding: 4px 0;">Shipping</td>
                  <td style="font-size: 13px; color: #3a3a3a; text-align: right; padding: 4px 0;">${parseFloat(order.shipping || 0) === 0 ? 'Free' : '₹' + parseFloat(order.shipping).toFixed(2)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 8px 0 0;"><div style="border-top: 2px solid #2d5a27;"></div></td>
                </tr>
                <tr>
                  <td style="font-size: 15px; font-weight: 700; color: #2d5a27; padding: 8px 0 0;">Total Paid</td>
                  <td style="font-size: 15px; font-weight: 700; color: #2d5a27; text-align: right; padding: 8px 0 0;">₹${parseFloat(order.total || 0).toFixed(2)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f5f2ec; padding: 24px 40px; text-align: center; border-top: 1px solid #e8e4d9;">
              <p style="margin: 0 0 6px; font-size: 13px; color: #2d5a27; font-weight: 600;">Thank you for choosing Velra Herbal! 🌿</p>
              <p style="margin: 0; font-size: 11px; color: #9ea99a;">This is a computer-generated invoice. No signature required. For queries, email us at support@velra.in</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  _buildAdminAlertHTML(subject, message) {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Admin Alert — Velra</title></head>
<body style="margin:0; padding:0; background:#f5f2ec; font-family: Arial, sans-serif;">
  <table width="100%" style="padding: 30px 0;"><tr><td align="center">
    <table width="560" style="background:#fff; border-radius:10px; overflow:hidden; max-width:560px; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
      <tr>
        <td style="background: linear-gradient(135deg,#2d5a27,#4a8c3f); padding:24px 32px;">
          <h2 style="margin:0; color:#fff; font-size:18px; letter-spacing:2px;">VELRA ADMIN ALERT</h2>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <h3 style="margin:0 0 14px; color:#c0392b; font-size:16px;">⚠️ ${subject}</h3>
          <p style="margin:0; font-size:14px; color:#3a3a3a; line-height:1.7;">${message}</p>
          <div style="margin-top:20px; padding:14px; background:#f9f7f2; border-left:3px solid #2d5a27; border-radius:4px;">
            <p style="margin:0; font-size:12px; color:#6b7565;">Time: ${new Date().toLocaleString('en-IN')}</p>
          </div>
        </td>
      </tr>
      <tr>
        <td style="background:#f5f2ec; padding:16px 32px; text-align:center; border-top:1px solid #e8e4d9;">
          <p style="margin:0; font-size:11px; color:#9ea99a;">Velra Herbal Admin Notification System — Do not reply to this email.</p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Public Methods
  // ─────────────────────────────────────────────────────────────────────────────

  async sendVerificationEmail(customer) {
    const transporter = await this._getTransporter();
    const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
    const verifyLink = `${serverUrl}/api/v1/customers/auth/verify-email?token=${customer.verification_token}`;

    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Email verification skipped for ${customer.email}. Token link: ${verifyLink}`);
      return false;
    }

    const fromAddress = await this._getFromAddress();
    const html = this._buildVerificationEmailHTML(customer, verifyLink);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: customer.email,
        subject: `Verify Your Velra Herbal Account`,
        html,
      });
      console.log(`[EmailService] Verification email sent to ${customer.email} — MsgId: ${info.messageId}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send verification email:`, err.message);
      return false;
    }
  }

  async sendPasswordResetEmail(customer, token) {
    const transporter = await this._getTransporter();
    const frontendUrl = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:8080';
    const resetLink = `${frontendUrl}/reset-password.html?token=${token}`;

    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Password reset skipped for ${customer.email}. Link: ${resetLink}`);
      return false;
    }

    const fromAddress = await this._getFromAddress();
    const html = this._buildPasswordResetEmailHTML(customer, resetLink);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: customer.email,
        subject: `Reset Your Password — Velra Herbal`,
        html,
      });
      console.log(`[EmailService] Password reset sent to ${customer.email} — MsgId: ${info.messageId}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send password reset:`, err.message);
      return false;
    }
  }

  async sendShippingUpdate(order) {
    const transporter = await this._getTransporter();
    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Shipping update email skipped for order ${order.order_id}`);
      return false;
    }

    const toEmail = order.customer_email || (order.customer && order.customer.email);
    if (!toEmail) return false;

    const fromAddress = await this._getFromAddress();
    const html = this._buildShippingUpdateHTML(order);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Your Order has been Shipped! — ${order.order_id} | Velra Herbal`,
        html,
      });
      console.log(`[EmailService] Shipping update sent to ${toEmail}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send shipping update:`, err.message);
      return false;
    }
  }

  async sendRefundNotification(order) {
    const transporter = await this._getTransporter();
    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Refund notification email skipped for order ${order.order_id}`);
      return false;
    }

    const toEmail = order.customer_email || (order.customer && order.customer.email);
    if (!toEmail) return false;

    const fromAddress = await this._getFromAddress();
    const html = this._buildRefundNotificationHTML(order);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Refund Confirmed — ${order.order_id} | Velra Herbal`,
        html,
      });
      console.log(`[EmailService] Refund notification sent to ${toEmail}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send refund notification:`, err.message);
      return false;
    }
  }

  /**
   * Send an order confirmation email to the customer.
   * @param {Object} order - Order object (with .customer_email, .customer_name, .items, etc.)
   */
  async sendOrderConfirmation(order) {
    const transporter = await this._getTransporter();
    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Order confirmation skipped for order ${order.order_id} (SMTP not configured)`);
      return false;
    }

    const toEmail = order.customer_email || (order.customer && order.customer.email);
    if (!toEmail) {
      console.warn('[EmailService] Cannot send order confirmation: no customer email on order.');
      return false;
    }

    const fromAddress = await this._getFromAddress();
    const html = this._buildOrderConfirmationHTML(order);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Order Confirmed — ${order.order_id} | Velra Herbal`,
        html,
      });
      console.log(`[EmailService] Order confirmation sent to ${toEmail} — MessageId: ${info.messageId}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send order confirmation:`, err.message);
      return false;
    }
  }

  /**
   * Send a tax invoice email to the customer.
   * @param {Object} order - Order object
   */
  async sendInvoice(order) {
    const transporter = await this._getTransporter();
    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Invoice email skipped for ${order.invoice_no} (SMTP not configured)`);
      return false;
    }

    const toEmail = order.customer_email || (order.customer && order.customer.email);
    if (!toEmail) {
      console.warn('[EmailService] Cannot send invoice: no customer email on order.');
      return false;
    }

    const fromAddress = await this._getFromAddress();
    const html = this._buildInvoiceHTML(order);

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Your Invoice ${order.invoice_no} — Velra Herbal`,
        html,
      });
      console.log(`[EmailService] Invoice sent to ${toEmail} — MessageId: ${info.messageId}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send invoice:`, err.message);
      return false;
    }
  }

  /**
   * Send a system alert email to the admin.
   * @param {string} subject
   * @param {string} message
   */
  async sendAdminAlert(subject, message) {
    const transporter = await this._getTransporter();
    if (!transporter) {
      console.log(`[EmailService] [NO-OP] Admin alert skipped — "${subject}" (SMTP not configured)`);
      return false;
    }

    try {
      const settingsService = require('./settingsService');
      const cfg = await settingsService.getSettings();
      const adminEmail = cfg.company_email || process.env.ADMIN_EMAIL || null;

      if (!adminEmail) {
        console.warn('[EmailService] No admin email configured. Alert not sent.');
        return false;
      }

      const fromAddress = await this._getFromAddress();
      const html = this._buildAdminAlertHTML(subject, message);

      const info = await transporter.sendMail({
        from: fromAddress,
        to: adminEmail,
        subject: `[VELRA ALERT] ${subject}`,
        html,
      });
      console.log(`[EmailService] Admin alert sent to ${adminEmail} — MessageId: ${info.messageId}`);
      return true;
    } catch (err) {
      console.error(`[EmailService] Failed to send admin alert:`, err.message);
      return false;
    }
  }

  /**
   * Verify SMTP connectivity — useful for testing settings from the admin panel.
   */
  async testConnection() {
    const transporter = await this._getTransporter();
    if (!transporter) return { success: false, message: 'SMTP not configured' };
    try {
      await transporter.verify();
      return { success: true, message: 'SMTP connection verified successfully' };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }
}

module.exports = new EmailService();
