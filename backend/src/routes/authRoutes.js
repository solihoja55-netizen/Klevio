import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import {
  forgotLimiters,
  loginLimiters,
  registerLimiter,
  resetLimiter,
} from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import {
  emailCodeSchema,
  forgotSchema,
  loginSchema,
  registerSchema,
  resetSchema,
} from '../validators/authValidator.js';

const router = Router();

// Сначала проверка данных, потом лимит: опечатка в форме не тратит попытку
router.post('/register', validateBody(registerSchema), registerLimiter, authController.register);
router.post('/login', validateBody(loginSchema), loginLimiters, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Подтверждение почты. Частоту писем и число попыток считает emailCodeService, в базе
router.post('/email/confirm', requireAuth, validateBody(emailCodeSchema), authController.confirmEmail);
router.post('/email/code', requireAuth, authController.sendEmailCode);

// Сброс пароля
router.post('/forgot-password', validateBody(forgotSchema), forgotLimiters, authController.forgotPassword);
router.post('/reset-password', validateBody(resetSchema), resetLimiter, authController.resetPassword);

export default router;
