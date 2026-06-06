const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../../config/db');
const emailService = require('../services/emailService');
const settingsService = require('../services/settingsService');
require('dotenv').config();

class CustomerAuthController {
  async register(req, res, next) {
    const { name, email, password, phone, address, state } = req.body;
    const client = await db.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Check if customer already exists
      const existingRes = await client.query('SELECT * FROM customers WHERE email = $1', [email]);
      let customer;
      
      if (existingRes.rows.length > 0) {
        customer = existingRes.rows[0];
        
        // If customer exists, already has a password, and was NOT soft-deleted, they are already registered
        if (customer.password_hash && !customer.is_deleted) {
          return res.status(400).json({
            status: 'error',
            statusCode: 400,
            message: 'Customer is already registered with this email address.',
          });
        }
      }

      const settings = await settingsService.getSettings();
      const isVerificationEnabled = settings.email_verification_enabled !== 'false' && process.env.DEV_BYPASS_EMAIL_VERIFICATION !== 'true';

      const passwordHash = await bcrypt.hash(password, 10);
      const verificationToken = isVerificationEnabled ? crypto.randomBytes(32).toString('hex') : null;
      const verificationTokenExpires = isVerificationEnabled ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null;
      const isVerified = !isVerificationEnabled;
      
      if (customer) {
        // Update guest checkout record or soft-deleted record to registered customer
          const updateQuery = `
            UPDATE customers
            SET name = $1,
                password_hash = $2,
                phone = $3,
                address = $4,
                state = $5,
                is_verified = $6,
                verification_token = $7,
                verification_token_expires = $8,
                verified_at = CASE WHEN $6 = true THEN CURRENT_TIMESTAMP ELSE null END,
                is_deleted = false
            WHERE id = $9
            RETURNING *;
          `;
          const updateRes = await client.query(updateQuery, [
            name,
            passwordHash,
            phone || customer.phone,
            address || customer.address,
            state || customer.state,
            isVerified,
            verificationToken,
            verificationTokenExpires,
            customer.id
          ]);
          customer = updateRes.rows[0];
      } else {
        // Create new customer record
          const insertQuery = `
            INSERT INTO customers (name, email, password_hash, phone, address, state, is_verified, verification_token, verification_token_expires, verified_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CASE WHEN $7 = true THEN CURRENT_TIMESTAMP ELSE null END)
            RETURNING *;
          `;
          const insertRes = await client.query(insertQuery, [
            name,
            email,
            passwordHash,
            phone || null,
            address || null,
            state || null,
            isVerified,
            verificationToken,
            verificationTokenExpires
          ]);
          customer = insertRes.rows[0];
      }

      await client.query('COMMIT');

      // Send verification email (non-blocking) only if email verification is enabled
      if (isVerificationEnabled && customer.verification_token) {
        emailService.sendVerificationEmail(customer).catch(err => {
          console.error('[CustomerAuth] Verification email failed:', err.message);
        });
      }

      res.status(201).json({
        status: 'success',
        statusCode: 201,
        message: isVerificationEnabled 
          ? 'Registration successful! Please check your email to verify your account.'
          : 'Registration successful! You can now log in.',
        data: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  async verifyEmail(req, res, next) {
    const token = req.query.token || req.params.token;
    
    try {
      if (!token) {
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'Verification token is required.',
        });
      }

      const selectQuery = 'SELECT id, verification_token_expires FROM customers WHERE verification_token = $1 AND is_deleted = false;';
      const result = await db.query(selectQuery, [token]);
      
      if (result.rows.length === 0) {
        const frontendUrl = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:8080';
        return res.redirect(`${frontendUrl}/login.html?verified=false&error=invalid`);
      }

      const customer = result.rows[0];
      if (customer.verification_token_expires && new Date(customer.verification_token_expires) < new Date()) {
        const frontendUrl = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:8080';
        return res.redirect(`${frontendUrl}/login.html?verified=false&error=expired`);
      }

      const customerId = customer.id;
      const updateQuery = `
        UPDATE customers
        SET is_verified = true, verification_token = null, verification_token_expires = null, verified_at = CURRENT_TIMESTAMP
        WHERE id = $1;
      `;
      await db.query(updateQuery, [customerId]);

      // Redirect to login page on the frontend with verified flag
      const frontendUrl = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:8080';
      res.redirect(`${frontendUrl}/login.html?verified=true`);
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    const { email, password } = req.body;
    
    try {
      const result = await db.query('SELECT * FROM customers WHERE email = $1 AND is_deleted = false', [email]);
      
      if (result.rows.length === 0) {
        return res.status(401).json({
          status: 'error',
          statusCode: 401,
          message: 'Invalid email or password.',
        });
      }

      const customer = result.rows[0];
      if (!customer.password_hash) {
        return res.status(401).json({
          status: 'error',
          statusCode: 401,
          message: 'Invalid email or password.',
        });
      }

      const isPasswordValid = await bcrypt.compare(password, customer.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({
          status: 'error',
          statusCode: 401,
          message: 'Invalid email or password.',
        });
      }

      const settings = await settingsService.getSettings();
      const isVerificationEnabled = settings.email_verification_enabled !== 'false' && process.env.DEV_BYPASS_EMAIL_VERIFICATION !== 'true';

      if (!customer.is_verified) {
        if (!isVerificationEnabled) {
          await db.query('UPDATE customers SET is_verified = true, verification_token = null, verification_token_expires = null, verified_at = CURRENT_TIMESTAMP WHERE id = $1', [customer.id]);
          customer.is_verified = true;
        } else {
          return res.status(403).json({
            status: 'error',
            statusCode: 403,
            message: 'Please verify your email address before logging in.',
          });
        }
      }

      // Track last login time
      await db.query('UPDATE customers SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1', [customer.id]);

      // Generate Access Token (expires in 1h)
      const accessToken = jwt.sign(
        { id: customer.id, name: customer.name, email: customer.email, type: 'customer' },
        process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
        { expiresIn: '1h' }
      );

      // Generate Refresh Token (expires in 30d)
      const refreshToken = crypto.randomBytes(40).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      // Save refresh token to db
      await db.query(
        'INSERT INTO customer_refresh_tokens (customer_id, token, expires_at) VALUES ($1, $2, $3)',
        [customer.id, refreshToken, expiresAt]
      );

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          accessToken,
          refreshToken,
          customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: 'Refresh token is required.',
      });
    }

    try {
      const result = await db.query(
        'SELECT r.*, c.name, c.email FROM customer_refresh_tokens r JOIN customers c ON r.customer_id = c.id WHERE r.token = $1 AND r.expires_at > CURRENT_TIMESTAMP',
        [refreshToken]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          status: 'error',
          statusCode: 401,
          message: 'Invalid or expired refresh token.',
        });
      }

      const session = result.rows[0];
      
      // Generate new access token
      const accessToken = jwt.sign(
        { id: session.customer_id, name: session.name, email: session.email, type: 'customer' },
        process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
        { expiresIn: '1h' }
      );

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          accessToken
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: 'Refresh token is required.',
      });
    }

    try {
      await db.query('DELETE FROM customer_refresh_tokens WHERE token = $1', [refreshToken]);
      
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Logged out successfully.'
      });
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req, res, next) {
    const { email } = req.body;
    
    try {
      const result = await db.query('SELECT * FROM customers WHERE email = $1 AND is_deleted = false', [email]);
      
      if (result.rows.length === 0 || !result.rows[0].password_hash) {
        // Return 200 even if email doesn't exist for security reasons (don't leak user list)
        return res.status(200).json({
          status: 'success',
          statusCode: 200,
          message: 'If the email exists, a password reset link has been sent.',
        });
      }

      const customer = result.rows[0];
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date();
      resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour expiry

      await db.query(
        'UPDATE customers SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
        [resetToken, resetExpires, customer.id]
      );

      // Send password reset email (non-blocking)
      emailService.sendPasswordResetEmail(customer, resetToken).catch(err => {
        console.error('[CustomerAuth] Password reset email failed:', err.message);
      });

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'If the email exists, a password reset link has been sent.',
      });
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req, res, next) {
    const { token, newPassword } = req.body;
    
    try {
      const result = await db.query(
        'SELECT id FROM customers WHERE reset_token = $1 AND reset_token_expires > CURRENT_TIMESTAMP',
        [token]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'Invalid or expired password reset token.',
        });
      }

      const customerId = result.rows[0].id;
      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      await db.query(
        'UPDATE customers SET password_hash = $1, reset_token = null, reset_token_expires = null WHERE id = $2',
        [newPasswordHash, customerId]
      );

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Password reset successful! You can now log in with your new password.',
      });
    } catch (error) {
      next(error);
    }
  }

  async googleLogin(req, res, next) {
    const { googleId, email, name, avatarUrl } = req.body;
    if (!googleId || !email || !name) {
      return res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: 'Google ID, email, and name are required.',
      });
    }

    try {
      const settings = await settingsService.getSettings();
      if (settings.google_login_enabled === 'false') {
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'Google Login is disabled by administrator.',
        });
      }
    } catch (err) {
      console.error('Failed to load settings in Google Login:', err);
    }

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      let result = await client.query('SELECT * FROM customers WHERE google_id = $1 OR email = $2', [googleId, email]);
      let customer;

      if (result.rows.length > 0) {
        customer = result.rows[0];
        const updateQuery = `
          UPDATE customers
          SET google_id = COALESCE(google_id, $1),
              auth_provider = COALESCE(auth_provider, 'google'),
              avatar_url = COALESCE(avatar_url, $2),
              is_verified = true,
              verified_at = COALESCE(verified_at, CURRENT_TIMESTAMP),
              is_deleted = false
          WHERE id = $3
          RETURNING *;
        `;
        const updateRes = await client.query(updateQuery, [googleId, avatarUrl || customer.avatar_url, customer.id]);
        customer = updateRes.rows[0];
      } else {
        const insertQuery = `
          INSERT INTO customers (name, email, google_id, auth_provider, avatar_url, is_verified, verified_at)
          VALUES ($1, $2, $3, 'google', $4, true, CURRENT_TIMESTAMP)
          RETURNING *;
        `;
        const insertRes = await client.query(insertQuery, [name, email, googleId, avatarUrl || null]);
        customer = insertRes.rows[0];
      }

      await client.query('COMMIT');

      // Track last login time
      await db.query('UPDATE customers SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1', [customer.id]);

      const accessToken = jwt.sign(
        { id: customer.id, name: customer.name, email: customer.email, type: 'customer' },
        process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
        { expiresIn: '1h' }
      );

      const refreshToken = crypto.randomBytes(40).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      await db.query(
        'INSERT INTO customer_refresh_tokens (customer_id, token, expires_at) VALUES ($1, $2, $3)',
        [customer.id, refreshToken, expiresAt]
      );

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          accessToken,
          refreshToken,
          customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            avatarUrl: customer.avatar_url
          }
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  async facebookLogin(req, res, next) {
    const { facebookId, email, name, avatarUrl } = req.body;
    if (!facebookId || !email || !name) {
      return res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: 'Facebook ID, email, and name are required.',
      });
    }

    try {
      const settings = await settingsService.getSettings();
      if (settings.facebook_login_enabled === 'false') {
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'Facebook Login is disabled by administrator.',
        });
      }
    } catch (err) {
      console.error('Failed to load settings in Facebook Login:', err);
    }

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      let result = await client.query('SELECT * FROM customers WHERE facebook_id = $1 OR email = $2', [facebookId, email]);
      let customer;

      if (result.rows.length > 0) {
        customer = result.rows[0];
        const updateQuery = `
          UPDATE customers
          SET facebook_id = COALESCE(facebook_id, $1),
              auth_provider = COALESCE(auth_provider, 'facebook'),
              avatar_url = COALESCE(avatar_url, $2),
              is_verified = true,
              verified_at = COALESCE(verified_at, CURRENT_TIMESTAMP),
              is_deleted = false
          WHERE id = $3
          RETURNING *;
        `;
        const updateRes = await client.query(updateQuery, [facebookId, avatarUrl || customer.avatar_url, customer.id]);
        customer = updateRes.rows[0];
      } else {
        const insertQuery = `
          INSERT INTO customers (name, email, facebook_id, auth_provider, avatar_url, is_verified, verified_at)
          VALUES ($1, $2, $3, 'facebook', $4, true, CURRENT_TIMESTAMP)
          RETURNING *;
        `;
        const insertRes = await client.query(insertQuery, [name, email, facebookId, avatarUrl || null]);
        customer = insertRes.rows[0];
      }

      await client.query('COMMIT');

      // Track last login time
      await db.query('UPDATE customers SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1', [customer.id]);

      const accessToken = jwt.sign(
        { id: customer.id, name: customer.name, email: customer.email, type: 'customer' },
        process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345',
        { expiresIn: '1h' }
      );

      const refreshToken = crypto.randomBytes(40).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      await db.query(
        'INSERT INTO customer_refresh_tokens (customer_id, token, expires_at) VALUES ($1, $2, $3)',
        [customer.id, refreshToken, expiresAt]
      );

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: {
          accessToken,
          refreshToken,
          customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            avatarUrl: customer.avatar_url
          }
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }
}

module.exports = new CustomerAuthController();
