import { Router } from 'express';
import * as shopController from '../controllers/shopController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateParams, validateQuery } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';
import { shopQuerySchema } from '../validators/shopValidator.js';

const router = Router();

router.get('/items', validateQuery(shopQuerySchema), shopController.list);
router.post('/items/:id/buy', requireAuth, validateParams(idParamsSchema), shopController.buy);

export default router;
