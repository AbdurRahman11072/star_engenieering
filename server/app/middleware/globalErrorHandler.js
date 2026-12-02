const { envConfig } = require('../config/envConfig');

// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Multer errors (file too large, unexpected field, ...)
  if (err.name === 'MulterError') {
    statusCode = 400;
  }
  // Malformed JSON bodies
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON request body';
  }

  if (statusCode >= 500) {
    console.error(`[api] ${req.method} ${req.originalUrl} ->`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    data: null,
    ...(envConfig.IS_PROD ? {} : { stack: statusCode >= 500 ? err.stack : undefined }),
  });
};

module.exports = globalErrorHandler;
