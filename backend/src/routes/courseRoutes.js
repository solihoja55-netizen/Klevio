import { Router } from 'express';
import * as courseController from '../controllers/courseController.js';
import { validateParams, validateQuery } from '../middleware/validate.js';
import { idParamsSchema } from '../validators/commonValidator.js';
import { courseQuerySchema } from '../validators/courseValidator.js';

const router = Router();

router.get('/', validateQuery(courseQuerySchema), courseController.list);
router.get('/:id', validateParams(idParamsSchema), courseController.getOne);

export default router;
