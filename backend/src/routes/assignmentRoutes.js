import { Router } from 'express';
import * as submissionController from '../controllers/submissionController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { submitSchema } from '../validators/assignmentValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';

const router = Router();

router.put(
  '/:id/submission',
  requireAuth,
  validateParams(idParamsSchema),
  validateBody(submitSchema),
  submissionController.submit,
);

export default router;
