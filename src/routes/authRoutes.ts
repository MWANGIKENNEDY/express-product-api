import { Router } from 'express';
import { signUp, signIn, signOut } from '../controllers/auth.controller';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

// POST /api/auth/signup - Register a new user (rate limited)
router.post('/signup', authLimiter, signUp);

// POST /api/auth/signin - Sign in existing user (rate limited)
router.post('/signin', authLimiter, signIn);

// POST /api/auth/signout - Sign out user (no rate limit needed)
router.post('/signout', signOut);

export default router;