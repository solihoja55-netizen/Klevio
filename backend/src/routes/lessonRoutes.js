import { Router } from 'express';
import * as progressController from '../controllers/progressController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireLessonAccess } from '../middleware/requireLessonAccess.js';
import { validateParams } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();

// Одна и та же защита для всех маршрутов урока
const lessonAccess = [requireAuth, validateParams(idParamsSchema), requireLessonAccess];

router.get('/:id', lessonAccess, progressController.getLesson);
router.put('/:id/complete', lessonAccess, progressController.completeLesson);

export default router;
