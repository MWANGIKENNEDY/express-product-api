import { config } from 'dotenv';
import { join } from 'path';
import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDB } from './database';
import routes from './routes';
import { errorMiddleware, notFound } from './middleware/errorHandler';
import { createEnvironmentLimiter } from './middleware/rateLimiter';

// Load environment-specific config
const env = process.env.NODE_ENV || 'development';
config({ path: join(__dirname, '..', 'config', `.env.${env}`) });

const app = express();

// Middleware
// Parse incoming JSON requests and make the data available in req.body
// Limits payload size to prevent DoS attacks (default: 100kb)
// Example: POST /api/products with JSON body becomes accessible via req.body
app.use(express.json());

// Parse URL-encoded form data (like HTML forms) and make it available in req.body
// extended: true allows parsing of nested objects and arrays using qs library
// extended: false uses querystring library (simpler, faster for basic forms)
// Example: form data "name=iPhone&price=999" becomes req.body = {name: "iPhone", price: "999"}
app.use(express.urlencoded({ extended: true }));

// Parse cookies from incoming requests and make them available in req.cookies
// Supports signed cookies for security when a secret is provided
// Example: Cookie "sessionId=abc123" becomes req.cookies.sessionId = "abc123"
app.use(cookieParser());

// HTTP request logger middleware for development
// 'dev' format: :method :url :status :response-time ms - :res[content-length]
// Example output: GET /api/products 200 15.123 ms - 1234
// Other formats: 'combined', 'common', 'short', 'tiny'
app.use(morgan('dev'));

// Security middleware that sets various HTTP headers to protect against common vulnerabilities
// - Sets Content-Security-Policy to prevent XSS attacks
// - Removes X-Powered-By header to hide Express usage  
// - Sets X-Frame-Options to prevent clickjacking
// - Sets X-Content-Type-Options to prevent MIME sniffing
// - Sets Strict-Transport-Security for HTTPS enforcement
// - And many more security headers automatically
app.use(helmet());

// Rate limiting middleware - protects against brute force attacks and API abuse
// Uses different limits based on environment (higher limits in development)
// Returns rate limit info in response headers for client awareness
app.use(createEnvironmentLimiter());

// Routes
app.use('/api', routes);

// Default route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Products API is running with hot reload! 🔥',
    environment: env,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware (MUST be after all routes)
// Order matters in Express - error middleware must come last

// Handle 404 errors for undefined routes
// Catches any request that doesn't match existing routes and creates a 404 error
app.use(notFound);

// Global error handler - catches all errors passed via next(error)
// Handles MongoDB-specific errors (CastError, ValidationError, duplicate keys)
// Provides consistent error response format across the entire API
// Must have 4 parameters (err, req, res, next) to be recognized as error middleware
app.use(errorMiddleware);

// Start server
async function startServer() {
  try {
    await connectDB();
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} (${env} mode)`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
