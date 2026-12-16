import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validateBody.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

const router = Router();

// Сначала проверка данных, потом лимит: опечатка в форме не тратит попытку
router.post('/register', validateBody(registerSchema), registerLimiter, authController.register);
router.post('/login', validateBody(loginSchema), loginLimiter, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

export default router;
