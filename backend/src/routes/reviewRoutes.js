import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { answerSchema } from '../validators/attemptValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();

// Начать тренировку: POST /courses/:id/review
router.post(
  '/:id/answer',
  requireAuth,
  validateParams(idParamsSchema),
  validateBody(answerSchema),
  reviewController.answerReview,
);

export default router;
