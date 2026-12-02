/**
 * Uniform JSON envelope for every /api/v1 response:
 *   { success, message, data, pagination? }
 */
const sendResponse = (res, { statusCode = 200, success = true, message = '', data = null, pagination } = {}) => {
  const body = { success, message, data };
  if (pagination) body.pagination = pagination;
  return res.status(statusCode).json(body);
};

module.exports = sendResponse;
