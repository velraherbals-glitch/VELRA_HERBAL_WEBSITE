const contactService = require('../services/contactService');

class ContactController {
  async submitContactMessage(req, res, next) {
    try {
      const savedMessage = await contactService.saveMessage(req.body);
      res.status(201).json({
        status: 'success',
        statusCode: 201,
        message: 'Your message has been submitted successfully!',
        data: savedMessage,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllMessages(req, res, next) {
    try {
      const messages = await contactService.getAllMessages();
      res.status(200).json({
        status: 'success',
        statusCode: 200,
        data: messages,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ContactController();
