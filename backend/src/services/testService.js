import { Lesson } from '../models/Lesson.js';
import { Test } from '../models/Test.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { keepReady } from './readinessService.js';

// Список для админа, без самих вопросов
export async function listTests({ lessonId, page, limit }) {
  const filter = lessonId ? { lessonId } : {};
  const [tests, total] = await Promise.all([
    Test.find(filter)
      .select('lessonId timeLimit createdAt updatedAt')
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Test.countDocuments(filter),
  ]);

  return { tests, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getTest(id) {
  const test = await Test.findById(id);
  if (!test) {
    throw new AppError(404, 'TEST_NOT_FOUND', 'Тест не найден');
  }
  return test;
}

// Что видит ученик на странице урока. Вопросов здесь нет
export async function getTestSummary(lessonId) {
  const test = await Test.findOne({ lessonId });
  return test && { _id: test._id, timeLimit: test.timeLimit, questionCount: test.questions.length };
}

export async function createTest(data) {
  if (!(await Lesson.exists({ _id: data.lessonId }))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'lessonId', message: 'Такого урока нет', code: 'WRONG_VALUE' },
    ]);
  }

  try {
    return await Test.create(data);
  } catch (error) {
    if (isDuplicateKey(error, 'lessonId')) {
      throw new AppError(409, 'TEST_EXISTS', 'У этого урока уже есть тест');
    }
    throw error;
  }
}

export async function updateTest(id, data) {
  const test = await getTest(id);
  return test.set(data).save();
}

export async function deleteTest(id) {
  const test = await getTest(id);

  // Иначе за копию теста можно было бы получить алмазы ещё раз
  if (await TestAttempt.exists({ testId: id })) {
    throw new AppError(409, 'TEST_STARTED', 'Тест уже проходили, удалить его нельзя. Его можно изменить');
  }

  const { courseId } = await Lesson.findById(test.lessonId).select('courseId');
  return keepReady(courseId, async () => {
    await test.deleteOne();
    return test;
  });
}
