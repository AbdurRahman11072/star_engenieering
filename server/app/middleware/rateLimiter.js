const rateLimit = require('express-rate-limit');

const json429 = (message) => (_req, res) =>
  res.status(429).json({ success: false, message, data: null });

/** General API limiter: generous because the CMS dashboard issues bursts of requests. */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json429('Too many requests. Please try again shortly.'),
});

/** Brute-force protection for the admin login endpoint. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json429('Too many login attempts. Please wait 15 minutes.'),
});

/** Spam protection for the public tender / inquiry form. */
const inquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json429('Too many submissions. Please call our hotline for urgent tenders.'),
});

module.exports = { apiLimiter, authLimiter, inquiryLimiter };
