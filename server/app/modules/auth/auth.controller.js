const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { envConfig } = require('../../config/envConfig');
const { AuthService } = require('./auth.service');

const AuthController = {
  login: asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    const data = AuthService.login(username, password);
    res.cookie(envConfig.COOKIE_NAME, data.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: envConfig.IS_PROD,
      maxAge: envConfig.COOKIE_MAX_AGE_MS,
      path: '/',
    });
    sendResponse(res, { message: 'Logged in successfully', data });
  }),

  logout: asyncHandler(async (_req, res) => {
    res.clearCookie(envConfig.COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: envConfig.IS_PROD,
      path: '/',
    });
    sendResponse(res, { message: 'Logged out successfully', data: null });
  }),

  me: asyncHandler(async (req, res) => {
    sendResponse(res, { message: 'Authenticated user', data: { user: req.user } });
  }),
};

module.exports = { AuthController };
