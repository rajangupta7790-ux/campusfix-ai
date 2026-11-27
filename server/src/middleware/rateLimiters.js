import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const make = (options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test', // do not block automated tests
    handler: (req, res, next) =>
      next(new AppError(429, 'RATE_LIMITED', 'Too many requests. Please try again later.')),
    ...options,
  });

// Many students share one campus Wi-Fi address, so this is generous
export const generalLimiter = make({ windowMs: 15 * 60 * 1000, limit: 1000 });

// Only FAILED logins count. Successful logins by other students do not lock anyone out.
export const loginLimiter = make({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
});

export const registerLimiter = make({ windowMs: 15 * 60 * 1000, limit: 30 });

// Limits how many complaints one user can create. Also protects AI usage.
export const createComplaintLimiter = make({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => String(req.user._id),
});

// Admin retries call the paid AI, so keep them limited per admin
export const aiRetryLimiter = make({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => String(req.user._id),
});