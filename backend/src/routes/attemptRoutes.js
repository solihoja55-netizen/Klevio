import { Router } from 'express';
import * as attemptController from '../controllers/attemptController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { answerSchema, attemptQuerySchema } from '../validators/attemptValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();
const checkId = validateParams(idParamsSchema);

// Все маршруты только для вошедших. Владельца попытки проверяет attemptService
router.use(requireAuth);

// /my стоит выше /:id, иначе Express примет my за id
router.get('/my', validateQuery(attemptQuerySchema), attemptController.listMy);
router.get('/:id', checkId, attemptController.getOne);
router.post('/:id/answer', checkId, validateBody(answerSchema), attemptController.answer);
router.post('/:id/finish', checkId, attemptController.finish);

export default router;
