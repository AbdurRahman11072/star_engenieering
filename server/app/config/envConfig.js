const path = require('path');
require('dotenv').config();

const ROOT = path.resolve(__dirname, '..', '..', '..');
const isProd = process.env.NODE_ENV === 'production';

if (isProd && (!process.env.JWT_SECRET || !process.env.ADMIN_PASSWORD)) {
  console.warn(
    '[config] JWT_SECRET and ADMIN_PASSWORD should be set in production. Falling back to insecure development defaults.'
  );
}

const envConfig = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PROD: isProd,
  PORT: Number(process.env.PORT) || 3000,

  // Auth (same-origin httpOnly cookie, Bearer header also accepted for API clients)
  JWT_SECRET: process.env.JWT_SECRET || 'star-engineering-cms-secret-2026',
  JWT_EXPIRES_IN: '7d',
  COOKIE_NAME: 'sec_token',
  COOKIE_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000,
  ADMIN_USER: {
    username: process.env.ADMIN_USERNAME || 'star_engineering',
    password: process.env.ADMIN_PASSWORD || 'star_engineering@@@1010',
    role: 'administrator',
    displayName: process.env.ADMIN_DISPLAY_NAME || 'Star Engineering Admin',
  },

  // Filesystem layout (single monorepo, one process)
  ROOT,
  DATA_DIR: path.join(ROOT, 'data'),
  DATA_FILE: path.join(ROOT, 'data', 'cms-db.json'),
  SEED_FILE: path.join(ROOT, 'data', 'cms-seed-default.json'),
  UPLOADS_DIR: path.join(ROOT, 'public', 'uploads'),
};

module.exports = { envConfig };
