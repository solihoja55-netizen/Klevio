import { Router } from 'express';
import * as locationController from '../controllers/locationController.js';

const router = Router();

router.get('/', locationController.list);

export default router;
