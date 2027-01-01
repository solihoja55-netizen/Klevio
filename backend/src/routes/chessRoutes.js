import { Router } from 'express';
import * as chessController from '../controllers/chessController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { gameSchema, puzzleMoveSchema } from '../validators/chessValidator.js';
import chessMatchRoutes from './chessMatchRoutes.js';

const router = Router();

router.use('/matches', chessMatchRoutes); // партия с другим учеником

router.get('/example', chessController.getExample); // «Мат в один ход» на главной, для гостя
router.get('/', requireAuth, chessController.getOverview);
router.post('/puzzle', requireAuth, chessController.openPuzzle);
router.post('/puzzle/move', requireAuth, validateBody(puzzleMoveSchema), chessController.answerPuzzle);
router.get('/games', requireAuth, chessController.listGames);
router.post('/games', requireAuth, validateBody(gameSchema), chessController.saveGame);

export default router;
