# Rate Limiting Strategy

## Overview
This project implements a sophisticated multi-tier rate limiting system that provides different limits for different types of operations, with environment-aware configurations.

## Rate Limiting Tiers

### 1. **General Limiter** (Default)
- **Limit:** 100 requests per 15 minutes
- **Applied to:** All routes by default
- **Use case:** General API protection

### 2. **Authentication Limiter** (Strict)
- **Limit:** 5 requests per 15 minutes
- **Applied to:** `/api/auth/signup`, `/api/auth/signin`
- **Features:** Only counts failed attempts
- **Use case:** Prevent brute force attacks on authentication

### 3. **Read Limiter** (Lenient)
- **Limit:** 200 requests per 15 minutes
- **Applied to:** GET endpoints (products, users)
- **Features:** Skips failed requests
- **Use case:** Allow more read operations

### 4. **User Operations Limiter** (Moderate)
- **Limit:** 30 requests per 15 minutes
- **Applied to:** POST, PUT, DELETE operations
- **Use case:** Moderate write operations

### 5. **Sensitive Operations Limiter** (Very Strict)
- **Limit:** 3 requests per 1 hour
- **Applied to:** Password resets, account deletions
- **Use case:** Highly sensitive operations

### 6. **Development Limiter**
- **Limit:** 1000 requests per 15 minutes
- **Applied to:** Development environment only
- **Use case:** Higher limits for development/testing

## Environment-Aware Configuration

```typescript
// Automatically switches based on NODE_ENV
const limiter = createEnvironmentLimiter();

// Development: 1000 requests/15min
// Production: 100 requests/15min
```

## Advanced Features

### 1. **User-Specific Rate Limiting**
```typescript
// Rate limit by user ID instead of IP for authenticated users
const userLimiter = createUserSpecificLimiter(200);
```

### 2. **Custom Error Messages**
- Consistent JSON error responses
- Includes `retryAfter` timestamp
- Different messages for different contexts

### 3. **Smart Request Counting**
- **Auth endpoints:** Only count failed attempts
- **Read endpoints:** Skip failed requests
- **Write endpoints:** Count all requests

## Implementation

### Route-Level Application
```typescript
// Authentication routes (strict)
router.post('/signin', authLimiter, signIn);

// Read operations (lenient)
router.get('/products', readLimiter, getAllProducts);

// Write operations (moderate)
router.post('/products', userLimiter, createProduct);
```

### Global Application
```typescript
// Applied to all routes
app.use(createEnvironmentLimiter());
```

## Response Headers

The system includes standard rate limit headers:
- `RateLimit-Limit`: Request limit per window
- `RateLimit-Remaining`: Requests remaining in current window
- `RateLimit-Reset`: Time when the rate limit resets

## Error Response Format

```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later.",
  "retryAfter": 1642678800
}
```

## Benefits Over Basic Rate Limiting

1. **Granular Control:** Different limits for different operations
2. **Environment Awareness:** Higher limits in development
3. **Smart Counting:** Only count relevant requests
4. **User-Specific:** Can rate limit by user instead of IP
5. **Better UX:** Clear error messages with retry information
6. **Security Focused:** Strict limits on sensitive operations
7. **Development Friendly:** High limits for testing

## Monitoring

Rate limit information is available in:
- Response headers (for clients)
- Server logs (for monitoring)
- Error responses (for debugging)

This multi-tier approach provides robust protection against abuse while maintaining good user experience for legitimate users.