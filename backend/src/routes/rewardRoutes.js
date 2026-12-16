import { Router } from 'express';
import * as rewardController from '../controllers/rewardController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/daily', requireAuth, rewardController.getDaily);
router.post('/daily', requireAuth, rewardController.claimDaily);

export default router;
