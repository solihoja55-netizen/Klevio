import { Router } from 'express';
import * as attemptController from '../controllers/attemptController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateParams } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();

const access = [requireAuth, validateParams(idParamsSchema)];

// Начал ли ученик курс, проверяет attemptService
router.get('/:id', access, attemptController.getTestInfo);
router.post('/:id/attempts', access, attemptController.start);

export default router;
