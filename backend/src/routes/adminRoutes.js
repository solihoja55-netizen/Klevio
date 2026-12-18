import express, { Router } from 'express';
import * as adminUserController from '../controllers/adminUserController.js';
import * as assignmentController from '../controllers/assignmentController.js';
import * as auditController from '../controllers/auditController.js';
import * as categoryController from '../controllers/categoryController.js';
import * as courseController from '../controllers/courseController.js';
import * as lessonController from '../controllers/lessonController.js';
import * as reportController from '../controllers/reportController.js';
import * as shopController from '../controllers/shopController.js';
import * as statsController from '../controllers/statsController.js';
import * as submissionController from '../controllers/submissionController.js';
import * as testController from '../controllers/testController.js';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  assignmentQuerySchema,
  createAssignmentSchema,
  reviewSchema,
  submissionQuerySchema,
  updateAssignmentSchema,
} from '../validators/assignmentValidator.js';
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator.js';
import { idParamsSchema, paginationSchema, positionSchema } from '../validators/commonValidator.js';
import {
  adminCourseQuerySchema,
  createCourseSchema,
  updateCourseSchema,
} from '../validators/courseValidator.js';
import {
  createLessonSchema,
  lessonEditorSchema,
  lessonQuerySchema,
  updateLessonSchema,
} from '../validators/lessonValidator.js';
import { overviewQuerySchema } from '../validators/overviewValidator.js';
import { adminLeaderboardQuerySchema, reportParamsSchema } from '../validators/reportValidator.js';
import {
  createShopItemSchema,
  shopQuerySchema,
  updateShopItemSchema,
} from '../validators/shopValidator.js';
import { createTestSchema, testQuerySchema, updateTestSchema } from '../validators/testValidator.js';
import {
  adjustDiamondsSchema,
  blockSchema,
  updateRoleSchema,
  userQuerySchema,
} from '../validators/userValidator.js';

const router = Router();
const checkId = validateParams(idParamsSchema);

// Действует на все маршруты ниже: пускаем только admin и superAdmin
router.use(requireAuth, requireRole('admin'));

// Урок с большим тестом не помещается в обычные 100 КБ. Тело разбираем только после проверки прав
router.use(express.json({ limit: '1mb' }));

router.get('/stats', validateQuery(overviewQuerySchema), statsController.getAdminStats);

router.get('/categories', categoryController.adminList);
router.post('/categories', validateBody(createCategorySchema), categoryController.create);
router.get('/categories/:id', checkId, categoryController.getOne);
router.patch('/categories/:id', checkId, validateBody(updateCategorySchema), categoryController.update);
router.put('/categories/:id/position', checkId, validateBody(positionSchema), categoryController.move);
router.delete('/categories/:id', checkId, categoryController.remove);

router.get('/courses', validateQuery(adminCourseQuerySchema), courseController.adminList);
router.post('/courses', validateBody(createCourseSchema), courseController.create);
router.get('/courses/:id', checkId, courseController.adminGetOne);
router.patch('/courses/:id', checkId, validateBody(updateCourseSchema), courseController.update);
router.delete('/courses/:id', checkId, courseController.remove);

router.get('/lessons', validateQuery(lessonQuerySchema), lessonController.list);
router.post('/lessons', validateBody(createLessonSchema), lessonController.create);
router.get('/lessons/:id', checkId, lessonController.getOne);
router.patch('/lessons/:id', checkId, validateBody(updateLessonSchema), lessonController.update);
// Страница редактора: урок, тест и задания одним запросом
router.get('/lessons/:id/editor', checkId, lessonController.getEditor);
router.put('/lessons/:id/editor', checkId, validateBody(lessonEditorSchema), lessonController.saveEditor);
router.put('/lessons/:id/position', checkId, validateBody(positionSchema), lessonController.move);
router.delete('/lessons/:id', checkId, lessonController.remove);

router.get('/tests', validateQuery(testQuerySchema), testController.list);
router.post('/tests', validateBody(createTestSchema), testController.create);
router.get('/tests/:id', checkId, testController.getOne);
router.patch('/tests/:id', checkId, validateBody(updateTestSchema), testController.update);
router.delete('/tests/:id', checkId, testController.remove);

router.get('/assignments', validateQuery(assignmentQuerySchema), assignmentController.list);
router.post('/assignments', validateBody(createAssignmentSchema), assignmentController.create);
router.get('/assignments/:id', checkId, assignmentController.getOne);
router.patch('/assignments/:id', checkId, validateBody(updateAssignmentSchema), assignmentController.update);
router.delete('/assignments/:id', checkId, assignmentController.remove);

router.get('/submissions', validateQuery(submissionQuerySchema), submissionController.list);
router.get('/submissions/counts', submissionController.getCounts);
router.patch('/submissions/:id', checkId, validateBody(reviewSchema), submissionController.review);

router.get('/shop-items', validateQuery(shopQuerySchema), shopController.adminList);
router.post('/shop-items', validateBody(createShopItemSchema), shopController.create);
router.get('/shop-items/:id', checkId, shopController.adminGetOne);
router.patch('/shop-items/:id', checkId, validateBody(updateShopItemSchema), shopController.update);
router.delete('/shop-items/:id', checkId, shopController.remove);
router.get('/purchases', shopController.listRecentPurchases);

router.get('/leaderboard', validateQuery(adminLeaderboardQuerySchema), reportController.getLeaderboard);
router.get('/reports/:name', validateParams(reportParamsSchema), reportController.getOne);

// Обычный админ здесь видит и блокирует только учеников, это проверяет adminUserService
router.get('/users', validateQuery(userQuerySchema), adminUserController.list);
router.get('/users/:id', checkId, adminUserController.getOne);
router.get('/users/:id/diamonds', checkId, validateQuery(paginationSchema), adminUserController.listDiamonds);
router.put('/users/:id/block', checkId, validateBody(blockSchema), adminUserController.block);
router.delete('/users/:id/block', checkId, adminUserController.unblock);

// Дальше только для superAdmin. Маршрутов для изменения журнала нет специально
router.use(requireRole('superAdmin'));

router.post('/users/:id/diamonds', checkId, validateBody(adjustDiamondsSchema), adminUserController.adjustDiamonds);
router.patch('/users/:id/role', checkId, validateBody(updateRoleSchema), userController.updateRole);

router.get('/audit-logs', validateQuery(paginationSchema), auditController.list);

export default router;
