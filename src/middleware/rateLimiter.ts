import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

// Extend Request interface to include rateLimit property
interface RateLimitRequest extends Request {
  rateLimit?: {
    resetTime?: number;
  };
}

// Custom error message handler
const rateLimitHandler = (req: RateLimitRequest, res: Response) => {
  res.status(429).json({
    success: false,
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.round((req.rateLimit?.resetTime || Date.now() + 900000) / 1000)
  });
};

// General API rate limiter - applies to all routes
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: rateLimitHandler,
  standardHeaders: true, // return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // disable `X-RateLimit-*` headers
  skipSuccessfulRequests: false,
  skipFailedRequests: false,
});

// Strict limiter for authentication endpoints (login, signup)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth attempts per windowMs
  message: (req: RateLimitRequest, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Too many authentication attempts from this IP, please try again after 15 minutes.',
      retryAfter: Math.round((req.rateLimit?.resetTime || Date.now() + 900000) / 1000)
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

// Moderate limiter for user operations (CRUD)
export const userLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 user operations per windowMs
  message: rateLimitHandler,
  standardHeaders: true,
  legacyHeaders: false,
});

// Lenient limiter for read-only operations
export const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 read requests per windowMs
  message: rateLimitHandler,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
});

// Very strict limiter for password reset/sensitive operations
export const sensitiveOperationsLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 sensitive operations per hour
  message: (req: RateLimitRequest, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Too many sensitive operations from this IP, please try again after 1 hour.',
      retryAfter: Math.round((req.rateLimit?.resetTime || Date.now() + 3600000) / 1000)
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Development-friendly limiter (higher limits)
export const devLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // much higher limit for development
  message: rateLimitHandler,
  standardHeaders: true,
  legacyHeaders: false,
});

// Dynamic limiter based on environment
export const createEnvironmentLimiter = () => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  if (isDevelopment) {
    return devLimiter;
  }
  
  return generalLimiter;
};

// Advanced: User-specific rate limiting (for authenticated users)
export const createUserSpecificLimiter = (maxRequests: number = 200) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    // Use user ID instead of IP for authenticated requests
    keyGenerator: (req: Request) => {
      const user = (req as any).user;
      return user ? `user_${user._id}` : req.ip || 'unknown';
    },
    message: (req: RateLimitRequest, res: Response) => {
      const user = (req as any).user;
      res.status(429).json({
        success: false,
        error: user 
          ? 'You have exceeded your request limit, please try again later.'
          : 'Too many requests from this IP, please try again later.',
        retryAfter: Math.round((req.rateLimit?.resetTime || Date.now() + 900000) / 1000)
      });
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};