import { getLessonForStudent } from '../services/progressService.js';

// Ставится после requireAuth. Пропускает только тех, кто начал курс этого урока,
// и кладёт урок и прогресс в req, чтобы не искать их второй раз
export async function requireLessonAccess(req, res, next) {
  const { lesson, progress } = await getLessonForStudent(req.user._id, req.params.id);
  req.lesson = lesson;
  req.progress = progress;
  next();
}
