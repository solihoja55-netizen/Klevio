import { Router } from 'express';
import * as attemptController from '../controllers/attemptController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { answerSchema } from '../validators/attemptValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();
const checkId = validateParams(idParamsSchema);

// Все маршруты только для вошедших. Владельца попытки проверяет attemptService
router.use(requireAuth);

router.get('/:id', checkId, attemptController.getOne);
router.post('/:id/answer', checkId, validateBody(answerSchema), attemptController.answer);

export default router;
