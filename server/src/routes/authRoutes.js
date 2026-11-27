import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiters.js';
import { registerSchema, loginSchema } from '../validators/auth.js';
import { register, login, logout, me } from '../controllers/authController.js';

const router = Router();

router.post('/register', registerLimiter, validate({ body: registerSchema }), asyncHandler(register));
router.post('/login', loginLimiter, validate({ body: loginSchema }), asyncHandler(login));
router.post('/logout', authenticate, asyncHandler(logout));
router.get('/me', authenticate, asyncHandler(me));

export default router;