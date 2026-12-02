const jwt = require('jsonwebtoken');
const AppError = require('../../error/AppError');
const { envConfig } = require('../../config/envConfig');

const AuthService = {
  /** Validates admin credentials and returns { token, user } or throws 401. */
  login(username, password) {
    const admin = envConfig.ADMIN_USER;
    if (username === admin.username && password === admin.password) {
      const token = jwt.sign(
        { username: admin.username, role: admin.role, displayName: admin.displayName },
        envConfig.JWT_SECRET,
        { expiresIn: envConfig.JWT_EXPIRES_IN }
      );
      return {
        token,
        user: {
          username: admin.username,
          role: admin.role,
          displayName: admin.displayName,
        },
      };
    }
    throw new AppError(401, 'Invalid username or password');
  },
};

module.exports = { AuthService };
