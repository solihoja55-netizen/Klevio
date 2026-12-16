import { Router } from 'express';
import * as attemptController from '../controllers/attemptController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateParams } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();

router.post('/:id/attempts', requireAuth, validateParams(idParamsSchema), attemptController.start);

export default router;
