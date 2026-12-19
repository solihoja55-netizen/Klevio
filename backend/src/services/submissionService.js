import mongoose from 'mongoose';
import { Submission } from '../models/Submission.js';
import { User } from '../models/User.js';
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

// Сколько работ в каждом статусе: { submitted, returned, graded }
export async function countByStatus() {
  const groups = await Submission.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  return {
    submitted: 0,
    returned: 0,
    graded: 0,
    ...Object.fromEntries(groups.map(({ _id, count }) => [_id, count])),
  };
}

// Список для админа. В очереди давно ждущие первыми, среди проверенных — наоборот, свежие
export async function listSubmissions({ status, assignmentId, page, limit }) {
  const filter = {
    ...(status && { status }),
    ...(assignmentId && { assignmentId }),
  };
  const order = !status || status === 'submitted' ? 1 : -1;
  const [submissions, total, counts] = await Promise.all([
    Submission.find(filter)
      .sort({ updatedAt: order, _id: order })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'name avatar hero')
      .populate({
        path: 'assignmentId',
        select: 'title description maxScore lessonId',
        populate: {
          path: 'lessonId',
          select: 'title courseId',
          populate: { path: 'courseId', select: 'title' },
        },
      }),
    Submission.countDocuments(filter),
    countByStatus(),
  ]);

  return { submissions, meta: { page, limit, total, pages: Math.ceil(total / limit), counts } };
}

export async function reviewSubmission(id, { version, status, score = null, feedback = '' }) {
  const submission = await Submission.findById(id);
  if (!submission) {
    throw new AppError(404, 'SUBMISSION_NOT_FOUND', 'Работа не найдена');
  }

  const assignment = await getAssignment(submission.assignmentId);
  if (score > assignment.maxScore) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      {
        field: 'score',
        message: `Оценка не больше ${assignment.maxScore}`,
        code: 'TOO_BIG',
        limit: assignment.maxScore,
      },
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
  const student = await User.findById(reviewed.userId).select('name');
  return { submission: reviewed, assignment, student };
}
