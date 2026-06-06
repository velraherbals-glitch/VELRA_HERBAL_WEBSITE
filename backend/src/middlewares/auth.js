const jwt = require('jsonwebtoken');
require('dotenv').config();

// Admin protection middleware
const protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345');

      if (decoded.type === 'customer') {
        return res.status(403).json({
          status: 'error',
          statusCode: 403,
          message: 'Access forbidden: Admin privilege required',
        });
      }

      req.admin = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role || 'admin',
      };

      return next();
    } catch (error) {
      return res.status(401).json({
        status: 'error',
        statusCode: 401,
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      statusCode: 401,
      message: 'Not authorized, no token provided',
    });
  }
};

// Customer protection middleware
const customerProtect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretvelraherbaljwtkey12345');

      if (decoded.type !== 'customer') {
        return res.status(403).json({
          status: 'error',
          statusCode: 403,
          message: 'Access forbidden: Customer account required',
        });
      }

      req.customer = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
      };

      return next();
    } catch (error) {
      return res.status(401).json({
        status: 'error',
        statusCode: 401,
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      statusCode: 401,
      message: 'Not authorized, no token provided',
    });
  }
};

// Check if admin has superadmin status or a specific role
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({
        status: 'error',
        statusCode: 403,
        message: 'You do not have permission to perform this action',
      });
    }
    next();
  };
};

module.exports = {
  protect,
  customerProtect,
  restrictTo,
};
