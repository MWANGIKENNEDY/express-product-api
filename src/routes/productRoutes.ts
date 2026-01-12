import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
  getProductsByUser,
  searchProducts
} from '../controllers';
import { readLimiter, userLimiter } from '../middleware/rateLimiter';
import { authorize } from '../middleware/auth.middleware';

const router = Router();

// Search endpoint (put before other GET routes to avoid conflicts)
router.get('/search', readLimiter, searchProducts);

// Public read operations with lenient rate limiting
router.get('/', readLimiter, getAllProducts);

// Protected routes - require authentication (put specific routes before parameterized ones)
// Get current user's products
router.get('/my/products', authorize, readLimiter, getMyProducts);

// Get products by specific user (public)
router.get('/user/:userId', readLimiter, getProductsByUser);

// Get product by ID (public) - must be last among GET routes
router.get('/:id', readLimiter, getProductById);

// Write operations with moderate rate limiting and authentication
router.post('/', authorize, userLimiter, createProduct);
router.put('/:id', authorize, userLimiter, updateProduct);
router.delete('/:id', authorize, userLimiter, deleteProduct);

export default router;