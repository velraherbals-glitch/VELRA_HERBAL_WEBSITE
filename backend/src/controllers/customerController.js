const customerService = require('../services/customerService');

class CustomerController {
  // Admin endpoints
  async getAllCustomers(req, res, next) {
    try {
      const { search, filter, sort } = req.query;
      const customers = await customerService.getAllCustomers({ search, filter, sort });
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: customers,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerById(req, res, next) {
    try {
      const customer = await customerService.getCustomerById(req.params.id);
      if (!customer) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyCustomerManually(req, res, next) {
    try {
      const updated = await customerService.verifyCustomerManually(req.params.id);
      if (!updated) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Customer verified successfully.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async unverifyCustomerManually(req, res, next) {
    try {
      const updated = await customerService.unverifyCustomerManually(req.params.id);
      if (!updated) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Customer marked as unverified.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async resendVerificationEmailManually(req, res, next) {
    try {
      await customerService.resendVerificationEmail(req.params.id);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Verification email resent successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  async softDeleteCustomer(req, res, next) {
    try {
      const deleted = await customerService.softDeleteCustomer(req.params.id);
      if (!deleted) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Customer soft-deleted successfully.',
        data: deleted,
      });
    } catch (error) {
      next(error);
    }
  }

  async restoreCustomer(req, res, next) {
    try {
      const restored = await customerService.restoreCustomer(req.params.id);
      if (!restored) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer not found',
        });
      }
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Customer restored successfully.',
        data: restored,
      });
    } catch (error) {
      next(error);
    }
  }

  // Customer endpoints (Protected by customerProtect middleware)
  async getProfile(req, res, next) {
    try {
      const customer = await customerService.getCustomerById(req.customer.id);
      if (!customer) {
        return res.status(404).json({
          status: 'error',
          statusCode: 404,
          message: 'Customer profile not found',
        });
      }
      
      // Exclude password hash from response
      delete customer.password_hash;
      delete customer.verification_token;
      delete customer.reset_token;
      delete customer.reset_token_expires;

      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { name, phone, address, state } = req.body;
      const updated = await customerService.updateCustomerProfile(req.customer.id, {
        name,
        phone,
        address,
        state
      });
      
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Profile updated successfully.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      await customerService.changeCustomerPassword(req.customer.id, currentPassword, newPassword);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Password changed successfully.',
      });
    } catch (error) {
      res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: error.message || 'Failed to change password.',
      });
    }
  }

  async getOrderHistory(req, res, next) {
    try {
      const orders = await customerService.getCustomerOrderHistory(req.customer.id);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: orders,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAddresses(req, res, next) {
    try {
      const addresses = await customerService.getCustomerAddresses(req.customer.id);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: addresses,
      });
    } catch (error) {
      next(error);
    }
  }

  async createAddress(req, res, next) {
    try {
      const { name, phone, addressLine, city, state, postalCode, isDefault } = req.body;
      const newAddress = await customerService.createCustomerAddress(req.customer.id, {
        name,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        isDefault
      });
      res.status(201).json({
        status: 'success',
        statusCode: 201,
        message: 'Address added successfully.',
        data: newAddress,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateAddress(req, res, next) {
    try {
      const addressId = req.params.id;
      const { name, phone, addressLine, city, state, postalCode, isDefault } = req.body;
      const updatedAddress = await customerService.updateCustomerAddress(req.customer.id, addressId, {
        name,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        isDefault
      });
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Address updated successfully.',
        data: updatedAddress,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAddress(req, res, next) {
    try {
      const addressId = req.params.id;
      await customerService.deleteCustomerAddress(req.customer.id, addressId);
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Address deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CustomerController();
