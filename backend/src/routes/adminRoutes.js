import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import * as courseController from '../controllers/courseController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator.js';
import { idParamsSchema } from '../validators/commonValidator.js';
import {
  adminCourseQuerySchema,
  createCourseSchema,
  updateCourseSchema,
} from '../validators/courseValidator.js';

const router = Router();
const checkId = validateParams(idParamsSchema);

// Действует на все маршруты ниже: пускаем только admin и superAdmin
router.use(requireAuth, requireRole('admin'));

router.get('/categories', categoryController.list);
router.post('/categories', validateBody(createCategorySchema), categoryController.create);
router.get('/categories/:id', checkId, categoryController.getOne);
router.patch('/categories/:id', checkId, validateBody(updateCategorySchema), categoryController.update);
router.delete('/categories/:id', checkId, categoryController.remove);

router.get('/courses', validateQuery(adminCourseQuerySchema), courseController.adminList);
router.post('/courses', validateBody(createCourseSchema), courseController.create);
router.get('/courses/:id', checkId, courseController.adminGetOne);
router.patch('/courses/:id', checkId, validateBody(updateCourseSchema), courseController.update);
router.delete('/courses/:id', checkId, courseController.remove);

export default router;
