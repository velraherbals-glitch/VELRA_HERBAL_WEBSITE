const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');
      return res.status(400).json({
        status: 'error',
        statusCode: 400,
        message: `Validation Error: ${errorMessage}`,
      });
    }

    req[source] = value;
    next();
  };
};

module.exports = validate;
