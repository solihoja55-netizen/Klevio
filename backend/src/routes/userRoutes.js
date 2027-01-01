import { Router } from 'express';
import * as achievementController from '../controllers/achievementController.js';
import * as activityController from '../controllers/activityController.js';
import * as assignmentController from '../controllers/assignmentController.js';
import * as favoriteController from '../controllers/favoriteController.js';
import * as leagueController from '../controllers/leagueController.js';
import * as noteController from '../controllers/noteController.js';
import * as progressController from '../controllers/progressController.js';
import * as rewardController from '../controllers/rewardController.js';
import * as shopController from '../controllers/shopController.js';
import * as statsController from '../controllers/statsController.js';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { seenSchema } from '../validators/achievementValidator.js';
import { paginationSchema, timeZoneSchema } from '../validators/commonValidator.js';
import { equipmentSchema } from '../validators/shopValidator.js';
import { updateProfileSchema } from '../validators/userValidator.js';

const router = Router();

router.get('/me', requireAuth, userController.getMe);
router.patch('/me', requireAuth, validateBody(updateProfileSchema), userController.updateMe);
router.get('/me/stats', requireAuth, statsController.getMyStats);
router.get('/me/tasks', requireAuth, validateQuery(timeZoneSchema), rewardController.getMyTasks);
router.get('/me/streak', requireAuth, validateQuery(timeZoneSchema), rewardController.getMyStreak);
router.get('/me/courses', requireAuth, progressController.listMyCourses);
router.get('/me/favorites', requireAuth, favoriteController.list);
router.get('/me/favorite-lessons', requireAuth, favoriteController.listLessons);
router.get('/me/notes', requireAuth, noteController.listMyNotes);
router.get('/me/assignments', requireAuth, assignmentController.listMyAssignments);
router.get('/me/purchases', requireAuth, shopController.listMyPurchases);
router.get('/me/diamonds', requireAuth, validateQuery(paginationSchema), userController.listMyDiamonds);
router.put('/me/equipment', requireAuth, validateBody(equipmentSchema), userController.setEquipment);
router.get('/me/achievements', requireAuth, achievementController.list);
// Новые, о которых сайт ещё не сообщил
router.get('/me/achievements/new', requireAuth, achievementController.listUnseen);
router.post('/me/achievements/seen', requireAuth, validateBody(seenSchema), achievementController.markSeen);
router.get('/me/league', requireAuth, leagueController.getMine);
// Сигнал «вкладка открыта», раз в минуту
router.post('/me/activity', requireAuth, activityController.signal);

export default router;
