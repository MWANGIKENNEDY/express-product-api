import { Router } from 'express';
import {
  getAllUsers,
  getUser,
  getCurrentUser,
  updateUser,
  deleteUser
} from '../controllers/user.controller';
import { authorize } from '../middleware/auth.middleware';
import { readLimiter, userLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public read routes with lenient rate limiting
router.get('/', readLimiter, getAllUsers);
router.get('/:id', readLimiter, getUser);

// Protected routes with moderate rate limiting
router.get('/me', authorize, readLimiter, getCurrentUser);
router.put('/:id', authorize, userLimiter, updateUser);
router.delete('/:id', authorize, userLimiter, deleteUser);

export default router;