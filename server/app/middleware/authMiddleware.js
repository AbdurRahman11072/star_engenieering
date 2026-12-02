const jwt = require('jsonwebtoken');
const AppError = require('../error/AppError');
const { envConfig } = require('../config/envConfig');

/** Reads the session token from the httpOnly cookie, falling back to a Bearer header. */
function extractToken(req) {
  const fromCookie = req.cookies && req.cookies[envConfig.COOKIE_NAME];
  if (fromCookie) return fromCookie;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
}

/**
 * Role-based guard, e.g. `authMiddleware(['administrator'])`.
 * Populates `req.user` with the decoded JWT payload.
 */
const authMiddleware =
  (roles = ['administrator']) =>
  (req, _res, next) => {
    const token = extractToken(req);
    if (!token) return next(new AppError(401, 'Unauthorized: Missing admin session'));
    try {
      const decoded = jwt.verify(token, envConfig.JWT_SECRET);
      if (roles.length && !roles.includes(decoded.role)) {
        return next(new AppError(403, 'Forbidden: insufficient role'));
      }
      req.user = decoded;
      return next();
    } catch (_err) {
      return next(new AppError(401, 'Unauthorized: Invalid or expired session'));
    }
  };

module.exports = authMiddleware;
module.exports.extractToken = extractToken;
