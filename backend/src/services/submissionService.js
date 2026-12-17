import mongoose from 'mongoose';
import { Submission } from '../models/Submission.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { getAssignment } from './assignmentService.js';
import { getLessonForStudent, isLessonCompleted } from './progressService.js';

// Сдать работу или изменить её, пока она не оценена
export async function submitWork(userId, assignmentId, { text = '', url = null }) {
  const assignment = await getAssignment(assignmentId);
  const { progress } = await getLessonForStudent(userId, assignment.lessonId); // и проверяет, что курс начат

  // Страница прячет форму сама, но запрос можно отправить и без неё
  if (!isLessonCompleted(progress, assignment.lessonId)) {
    throw new AppError(403, 'ASSIGNMENT_LOCKED', 'Задание откроется, когда вы пройдёте урок');
  }
  return saveWork(userId, assignmentId, { text, url });
}

async function saveWork(userId, assignmentId, work) {
  try {
    // Проверка статуса и запись — одна операция. Прежние оценка и отзыв стираются:
    // они относились к старой работе
    return await Submission.findOneAndUpdate(
      { userId, assignmentId, status: mongoose.trusted({ $ne: 'graded' }) },
      { $set: { ...work, status: 'submitted', score: null, feedback: '' }, $inc: { version: 1 } },
      { upsert: true, returnDocument: 'after' },
    );
  } catch (error) {
    // Работа есть, но под условие не подошла, и база попыталась создать вторую
    if (!isDuplicateKey(error, 'assignmentId')) {
      throw error;
    }
    if (await Submission.exists({ userId, assignmentId, status: 'graded' })) {
      throw new AppError(409, 'SUBMISSION_GRADED', 'Работа уже оценена, изменить её нельзя');
    }
    // Первую сдачу отправили дважды одновременно. Теперь работа есть, повтор её обновит
    return saveWork(userId, assignmentId, work);
  }
}

// Список для админа. Давно ждущие первыми
export async function listSubmissions({ status, assignmentId, page, limit }) {
  const filter = {
    ...(status && { status }),
    ...(assignmentId && { assignmentId }),
  };
  const [submissions, total] = await Promise.all([
    Submission.find(filter)
      .sort({ updatedAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'name avatar')
      .populate('assignmentId', 'title maxScore lessonId'),
    Submission.countDocuments(filter),
  ]);

  return { submissions, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function reviewSubmission(id, { version, status, score = null, feedback = '' }) {
  const submission = await Submission.findById(id);
  if (!submission) {
    throw new AppError(404, 'SUBMISSION_NOT_FOUND', 'Работа не найдена');
  }

  const assignment = await getAssignment(submission.assignmentId);
  if (score > assignment.maxScore) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'score', message: `Оценка не больше ${assignment.maxScore}` },
    ]);
  }

  // version в фильтре: если ученик успел изменить работу, версия уже другая
  // и оценка за старый вариант не сохранится
  const reviewed = await Submission.findOneAndUpdate(
    { _id: id, version },
    { $set: { status, score, feedback }, $inc: { version: 1 } },
    { returnDocument: 'after' },
  );
  if (!reviewed) {
    throw new AppError(409, 'SUBMISSION_CHANGED', 'Работа изменилась, откройте её заново');
  }
  return { submission: reviewed, assignment };
}
