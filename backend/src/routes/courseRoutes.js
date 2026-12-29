import { Router } from 'express';
import * as courseController from '../controllers/courseController.js';
import * as favoriteController from '../controllers/favoriteController.js';
import * as progressController from '../controllers/progressController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { idParamsSchema, timeZoneSchema } from '../validators/commonValidator.js';
import { courseQuerySchema, enrollSchema } from '../validators/courseValidator.js';

const router = Router();
const checkId = validateParams(idParamsSchema);

router.get('/', validateQuery(courseQuerySchema), courseController.list);
router.get('/:id', checkId, courseController.getOne);
router.post(
  '/:id/enroll',
  requireAuth,
  checkId,
  validateBody(enrollSchema),
  progressController.enroll,
);
router.delete('/:id/enroll', requireAuth, checkId, progressController.removeMyCourse);
router.get('/:id/progress', requireAuth, checkId, progressController.getCourseProgress);
router.get('/:id/words', requireAuth, checkId, progressController.listCourseWords);
router.get(
  '/:id/quest',
  requireAuth,
  checkId,
  validateQuery(timeZoneSchema),
  progressController.getCourseQuest,
);
router.put('/:id/favorite', requireAuth, checkId, favoriteController.add);
router.delete('/:id/favorite', requireAuth, checkId, favoriteController.remove);

export default router;
