import { Router } from 'express';
import * as leaderboardController from '../controllers/leaderboardController.js';
import { optionalAuth } from '../middleware/optionalAuth.js';
import { validateQuery } from '../middleware/validate.js';
import { leaderboardQuerySchema } from '../validators/leaderboardValidator.js';

const router = Router();

router.get('/', optionalAuth, validateQuery(leaderboardQuerySchema), leaderboardController.list);

export default router;
