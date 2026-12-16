import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { validateBody } from '../middleware/validateBody.js';
import { registerSchema } from '../validators/authValidator.js';

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);

export default router;
