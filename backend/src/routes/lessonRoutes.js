import { Router } from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import * as noteController from '../controllers/noteController.js';
import * as progressController from '../controllers/progressController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireLessonAccess } from '../middleware/requireLessonAccess.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';
import { noteSchema } from '../validators/noteValidator.js';

const router = Router();

// Одна и та же защита для всех маршрутов урока
const lessonAccess = [requireAuth, validateParams(idParamsSchema), requireLessonAccess];

router.get('/:id', lessonAccess, progressController.getLesson);
router.put('/:id/complete', lessonAccess, progressController.completeLesson);
router.get('/:id/note', lessonAccess, noteController.getNote);
router.put('/:id/note', lessonAccess, validateBody(noteSchema), noteController.saveNote);
router.put('/:id/favorite', lessonAccess, favoriteController.addLesson);
// Убрать можно и урок, который успели закрыть
router.delete('/:id/favorite', requireAuth, validateParams(idParamsSchema), favoriteController.removeLesson);

export default router;
