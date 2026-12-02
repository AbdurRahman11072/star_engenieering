class AppError extends Error {
  /**
   * @param {number} statusCode HTTP status code
   * @param {string} message Human readable message returned to the client
   */
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
    Error.captureStackTrace?.(this, this.constructor);
  }
}

module.exports = AppError;
