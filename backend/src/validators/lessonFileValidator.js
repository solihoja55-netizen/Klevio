import { z } from 'zod';
import { createAssignmentSchema } from './assignmentValidator.js';
import { NOT_JSON, slug } from './commonValidator.js';
import { createCourseSchema } from './courseValidator.js';
import { createLessonSchema } from './lessonValidator.js';
import { createTestSchema } from './testValidator.js';

// Файл с готовыми уроками: backend/content/*.json.
// Правила те же, что и у админ-панели, поэтому берём те же схемы.
// courseId, lessonId и order в файле не нужны: их поставит импорт
const fileLesson = createLessonSchema.omit({ courseId: true, order: true }).extend({
  test: createTestSchema.omit({ lessonId: true }),
  assignments: z
    .array(createAssignmentSchema.omit({ lessonId: true }), 'Укажите список заданий')
    .max(10, 'Не больше 10 заданий'),
});

export const lessonFileSchema = z.object(
  {
    course: createCourseSchema.pick({ track: true, level: true, description: true }).required(),
    lessons: z
      .array(fileLesson, 'Укажите список уроков')
      .min(1, 'В файле нет уроков')
      .max(100, 'Не больше 100 уроков')
      // По названию update-lessons и import-translations узнают урок
      .refine(
        (lessons) => new Set(lessons.map(({ title }) => title)).size === lessons.length,
        'Названия уроков не должны повторяться',
      ),
  },
  NOT_JSON,
);

// Файл обычного курса: backend/content/courses/arithmetic.json. Уроки такие же,
// а курс вместо языка и уровня назван разделом и названием
export const courseFileSchema = lessonFileSchema.extend({
  course: createCourseSchema
    .pick({ title: true, description: true })
    .required()
    .extend({ category: slug }),
});
