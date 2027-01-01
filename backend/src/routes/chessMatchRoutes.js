import { Router } from 'express';
import * as chessMatchController from '../controllers/chessMatchController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  matchActionSchema,
  matchMoveSchema,
  matchParamsSchema,
  matchQuerySchema,
  matchSchema,
} from '../validators/chessValidator.js';

// Партия с другим учеником: /chess/matches. Лимит запросов у неё свой (matchLimiter в app.js)
const router = Router();
router.use(requireAuth);

const checkCode = validateParams(matchParamsSchema);

router.get('/', chessMatchController.listMatches);
router.post('/', validateBody(matchSchema), chessMatchController.createMatch);
router.get('/:code', checkCode, validateQuery(matchQuerySchema), chessMatchController.readMatch);
router.delete('/:code', checkCode, chessMatchController.cancelInvite);
router.post('/:code/accept', checkCode, chessMatchController.acceptMatch);
router.post('/:code/move', checkCode, validateBody(matchMoveSchema), chessMatchController.moveInMatch);
router.post('/:code/action', checkCode, validateBody(matchActionSchema), chessMatchController.actInMatch);

export default router;
