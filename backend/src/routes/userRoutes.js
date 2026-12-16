import { Router } from 'express';
import * as favoriteController from '../controllers/favoriteController.js';
import * as progressController from '../controllers/progressController.js';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/me', requireAuth, userController.getMe);
router.get('/me/courses', requireAuth, progressController.listMyCourses);
router.get('/me/favorites', requireAuth, favoriteController.list);

export default router;
