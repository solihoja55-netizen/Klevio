import { getPracticeTopics } from '../config/practice.js';
import { giveRewards } from '../services/achievementService.js';
import { listForStudent } from '../services/assignmentService.js';
import { checkStepsDone, getStepSummary } from '../services/chessStepService.js';
import { getPublicCourse } from '../services/courseService.js';
import * as progressService from '../services/progressService.js';
import { getCourseQuest as getQuest } from '../services/questService.js';
import { getTestSummary } from '../services/testService.js';
import { getStudentTitle, getTranslation, translate } from '../utils/translations.js';

export async function enroll(req, res) {
  const { progress, created } = await progressService.enroll(
    req.user._id,
    req.params.id,
    req.body.startLesson,
  );
  res.status(created ? 201 : 200).json({ data: progress });
}

export async function removeMyCourse(req, res) {
  await progressService.removeMyCourse(req.user._id, req.params.id);
  res.status(204).end();
}

// req.lesson и req.progress уже загрузил middleware requireLessonAccess
export async function getLesson(req, res) {
  const isCompleted = progressService.isLessonCompleted(req.progress, req.lesson._id);
  const [course, test, assignments, board] = await Promise.all([
    getPublicCourse(req.lesson.courseId, req.locale), // герой раздела, прошлый и следующий урок
    getTestSummary(req.lesson._id),
    listForStudent(req.user._id, req.lesson._id, {
      isOpen: isCompleted,
      locale: req.locale,
    }),
    getStepSummary(req.user._id, req.lesson),
  ]);
  const isFavorite = req.user.favoriteLessons.some((id) => id.equals(req.lesson._id));
  res.json({
    data: {
      ...translate(req.lesson, req.locale),
      title: getStudentTitle(req.lesson, req.locale),
      // null: перевода нет, урок на языке оригинала
      contentLocale: getTranslation(req.lesson, req.locale) ? req.locale : null,
      isCompleted,
      isFavorite,
      course,
      test,
      assignments,
      practice: undefined, // темы нужны только серверу
      steps: undefined, // здесь верные ходы
      board, // шаги на доске: { total, isDone }
      hasPractice: getPracticeTopics(req.lesson, course).length > 0,
    },
  });
}

export async function completeLesson(req, res) {
  const isCompleted = progressService.isLessonCompleted(req.progress, req.lesson._id);
  await checkStepsDone(req.user._id, req.lesson, isCompleted);
  const progress = await progressService.completeLesson(req.progress._id, req.lesson._id);
  await giveRewards(req.user._id, 'lesson');
  res.json({ data: progress });
}

export async function getCourseQuest(req, res) {
  res.json({ data: await getQuest(req.user._id, req.params.id, req.validQuery.tz) });
}

export async function getCourseProgress(req, res) {
  res.json({ data: await progressService.getCourseProgress(req.user._id, req.params.id) });
}

export async function listCourseWords(req, res) {
  const lessons = await progressService.listCourseWords(
    req.user._id,
    req.params.id,
    req.locale,
  );
  res.json({ data: lessons, meta: { total: lessons.length } });
}

export async function listMyCourses(req, res) {
  const courses = await progressService.listMyCourses(req.user._id, req.locale);
  res.json({ data: courses, meta: { total: courses.length } });
}
