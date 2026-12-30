import { Router } from 'express';
import * as rewardController from '../controllers/rewardController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { timeZoneSchema } from '../validators/commonValidator.js';
import { puzzleMoveSchema } from '../validators/puzzleValidator.js';
import { buyFreezeSchema } from '../validators/streakValidator.js';
import { trainerResultSchema, trainerStartSchema } from '../validators/trainerValidator.js';

const router = Router();

router.get('/daily', requireAuth, rewardController.getDaily);
router.post('/daily', requireAuth, rewardController.claimDaily);
router.get('/puzzle', requireAuth, rewardController.getPuzzle);
router.post('/puzzle', requireAuth, validateBody(puzzleMoveSchema), rewardController.answerPuzzle);
router.get('/puzzles', requireAuth, rewardController.listPuzzles);
router.get('/quests/example', rewardController.listExampleQuests); // для гостя
router.post(
  '/streak/freeze',
  requireAuth,
  validateQuery(timeZoneSchema),
  validateBody(buyFreezeSchema),
  rewardController.buyStreakFreeze,
);
router.get('/trainers', requireAuth, rewardController.getTrainers);
router.post('/trainers/start', requireAuth, validateBody(trainerStartSchema), rewardController.startTrainer);
router.post('/trainers', requireAuth, validateBody(trainerResultSchema), rewardController.saveTrainerResult);

export default router;
