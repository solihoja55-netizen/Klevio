import { listForStudent } from '../services/assignmentService.js';
import { getPublicCourse } from '../services/courseService.js';
import * as progressService from '../services/progressService.js';
import { getTestSummary } from '../services/testService.js';

export async function enroll(req, res) {
  const { progress, created } = await progressService.enroll(req.user._id, req.params.id);
  res.status(created ? 201 : 200).json({ data: progress });
}

// req.lesson и req.progress уже загрузил middleware requireLessonAccess
export async function getLesson(req, res) {
  const isCompleted = progressService.isLessonCompleted(req.progress, req.lesson._id);
  const [course, test, assignments] = await Promise.all([
    getPublicCourse(req.lesson.courseId), // герой раздела, прошлый и следующий урок
    getTestSummary(req.lesson._id),
    listForStudent(req.user._id, req.lesson._id, { isOpen: isCompleted }),
  ]);
  res.json({ data: { ...req.lesson.toJSON(), isCompleted, course, test, assignments } });
}

export async function completeLesson(req, res) {
  res.json({ data: await progressService.completeLesson(req.progress._id, req.lesson._id) });
}

export async function getCourseProgress(req, res) {
  res.json({ data: await progressService.getCourseProgress(req.user._id, req.params.id) });
}

export async function listMyCourses(req, res) {
  const courses = await progressService.listMyCourses(req.user._id);
  res.json({ data: courses, meta: { total: courses.length } });
}
