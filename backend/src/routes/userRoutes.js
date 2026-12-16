import { Router } from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import * as progressController from '../controllers/progressController.js';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/userValidator.js';

const router = Router();

router.get('/me', requireAuth, userController.getMe);
router.patch('/me', requireAuth, validateBody(updateProfileSchema), userController.updateMe);
router.get('/me/courses', requireAuth, progressController.listMyCourses);
router.get('/me/favorites', requireAuth, favoriteController.list);

export default router;
