import { Router } from 'express';
import * as chessController from '../controllers/chessController.js';
import * as favoriteController from '../controllers/favoriteController.js';
import * as noteController from '../controllers/noteController.js';
import * as practiceController from '../controllers/practiceController.js';
import * as progressController from '../controllers/progressController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireLessonAccess } from '../middleware/requireLessonAccess.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { openStepsSchema, stepAnswerSchema, stepMoveSchema } from '../validators/chessValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';
import { noteSchema } from '../validators/noteValidator.js';
import { practiceAnswerSchema } from '../validators/practiceValidator.js';

const router = Router();

// Одна и та же защита для всех маршрутов урока
const lessonAccess = [requireAuth, validateParams(idParamsSchema), requireLessonAccess];

router.get('/:id', lessonAccess, progressController.getLesson);
router.put('/:id/complete', lessonAccess, progressController.completeLesson);
router.get('/:id/note', lessonAccess, noteController.getNote);
router.put('/:id/note', lessonAccess, validateBody(noteSchema), noteController.saveNote);
// Тренажёр «Ещё задачи». POST, а не GET: первое открытие создаёт задачу
router.post('/:id/practice', lessonAccess, practiceController.openPractice);
router.post('/:id/practice/answer', lessonAccess, validateBody(practiceAnswerSchema), practiceController.answerPractice);
// Шаги на доске в уроке шахмат
router.post('/:id/steps', lessonAccess, validateBody(openStepsSchema), chessController.openSteps);
router.post('/:id/steps/move', lessonAccess, validateBody(stepMoveSchema), chessController.moveStep);
router.post('/:id/steps/answer', lessonAccess, validateBody(stepAnswerSchema), chessController.answerStep);
router.put('/:id/favorite', lessonAccess, favoriteController.addLesson);
// Убрать можно и урок, который успели закрыть
router.delete('/:id/favorite', requireAuth, validateParams(idParamsSchema), favoriteController.removeLesson);

export default router;
