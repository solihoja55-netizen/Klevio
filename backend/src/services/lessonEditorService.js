import { getPracticeTopics } from '../config/practice.js';
import { Assignment } from '../models/Assignment.js';
import { Category } from '../models/Category.js';
import { Course } from '../models/Course.js';
import { Test } from '../models/Test.js';
import { AppError } from '../utils/AppError.js';
import { PRACTICE_SUBJECTS } from '../utils/practice/index.js';
import { getTranslationStates } from '../utils/translations.js';
import { createAssignment, deleteAssignment, updateAssignment } from './assignmentService.js';
import { getLesson } from './lessonService.js';
import { keepReady } from './readinessService.js';
import { createTest, deleteTest, updateTest } from './testService.js';

// Урок вместе с тестом и заданиями: всё, что админ меняет на одной странице.
// Тексты здесь всегда на языке оригинала. translations: какие есть переводы и не устарели ли они
export async function getLessonEditor(id) {
  const lesson = await getLesson(id);
  const [course, test, assignments] = await Promise.all([
    Course.findById(lesson.courseId).select('title status track categoryId'),
    Test.findOne({ lessonId: id }),
    Assignment.find({ lessonId: id }).sort({ _id: 1 }),
  ]);
  const category = await Category.findById(course.categoryId).select('name slug');

  return {
    ...lesson.toJSON(),
    course: { ...course.toJSON(), category },
    test,
    assignments,
    practice: getPracticeTopics(lesson, course),
    // Из каких тем можно выбирать: { algebra: ['linearSimple', …], … }
    practiceTopics: Object.fromEntries(
      Object.entries(PRACTICE_SUBJECTS).map(([subject, topics]) => [subject, Object.keys(topics)]),
    ),
    translations: getTranslationStates([lesson, ...(test ? [test] : []), ...assignments]),
  };
}

async function saveTest(lessonId, data) {
  const test = await Test.findOne({ lessonId }).select('_id');
  if (data) {
    return test ? updateTest(test._id, data) : createTest({ ...data, lessonId });
  }
  return test && deleteTest(test._id);
}

// Задания, которых нет в списке, удаляются. Сданное задание deleteAssignment удалить не даст
async function saveAssignments(lessonId, items) {
  const existing = await Assignment.find({ lessonId }).select('_id');
  const keptIds = items.filter(({ _id }) => _id).map(({ _id }) => _id);

  if (keptIds.some((id) => !existing.some((item) => item._id.equals(id)))) {
    throw new AppError(404, 'ASSIGNMENT_NOT_FOUND', 'Задание не найдено, обновите страницу');
  }
  for (const { _id } of existing) {
    if (!keptIds.some((id) => _id.equals(id))) {
      await deleteAssignment(_id);
    }
  }
  for (const { _id, ...data } of items) {
    await (_id ? updateAssignment(_id, data) : createAssignment({ ...data, lessonId }));
  }
}

// Редактор присылает темы задач всегда. Их не меняли — в урок не пишем,
// чтобы он и дальше брал темы из config/practice.js
async function isSamePractice(lesson, topics) {
  const course = await Course.findById(lesson.courseId).select('title');
  const old = getPracticeTopics(lesson, course);
  return old.length === topics.length && old.every((topic) => topics.includes(topic));
}

// Вызывать внутри транзакции: урок, тест и задания сохраняются вместе или никак.
// version: если урок успели изменить в другой вкладке, чужую правку не затираем
export async function saveLessonEditor(id, { version, test, assignments, practice, ...fields }) {
  const lesson = await getLesson(id);
  if (lesson.version !== version) {
    throw new AppError(409, 'LESSON_CHANGED', 'Урок уже изменили в другом месте');
  }

  return keepReady(lesson.courseId, async () => {
    if (practice && !(await isSamePractice(lesson, practice))) {
      lesson.practice = practice;
    }
    await lesson.set({ ...fields, version: version + 1 }).save();
    await saveTest(lesson._id, test);
    await saveAssignments(lesson._id, assignments);
    return lesson;
  });
}
