import { z } from 'zod';
import { HEROES } from '../models/User.js';
import { SCENES } from '../utils/visualOptions.js';
import { createAssignmentSchema } from './assignmentValidator.js';
import { httpsUrl, makeUpdateSchema, NOT_JSON, objectId, pagination } from './commonValidator.js';
import { lessonCalculatorSchema } from './lessonCalcValidator.js';
import { lessonFigureSchema } from './lessonFigureValidator.js';
import { lessonStepsSchema } from './lessonStepValidator.js';
import { lessonStudioSchema } from './lessonStudioValidator.js';
import { lessonWorldSchema } from './lessonWorldValidator.js';
import { createTestSchema } from './testValidator.js';
import { PRACTICE_TOPICS } from '../utils/practice/index.js';
import { TRAINER_KEYS } from '../utils/trainers.js';

// Пример: rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
const FEN = /^([1-8pnbrqkPNBRQK]{1,8}\/){7}[1-8pnbrqkPNBRQK]{1,8} [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d{1,3} \d{1,4}$/;

const image = z.object(
  {
    url: httpsUrl,
    // Описание картинки для тех, кто её не видит
    alt: z.string('Укажите описание картинки').trim().max(200, 'Не длиннее 200 символов'),
  },
  'Картинка: { url, alt }',
);

// Обязательная строка. name — как поле называется в тексте ошибки
function line(name, max) {
  return z
    .string(`${name}: нужна строка`)
    .trim()
    .min(1, `${name}: заполните поле`)
    .max(max, `${name}: не длиннее ${max} символов`);
}

function list(item, name, max) {
  return z
    .array(item, `${name}: нужен список`)
    .min(1, `${name}: добавьте хотя бы одну строку`)
    .max(max, `${name}: не больше ${max} строк`);
}

// Перевода может не быть: в шахматах или алгебре переводить нечего
const visualTranslation = z
  .string('Перевод должен быть строкой')
  .trim()
  .max(300, 'Перевод не длиннее 300 символов');

// 16 символов: один эмодзи иногда состоит из нескольких знаков, например 👨‍👩‍👧
const picture = line('Картинка', 16);

const visual = z.object(
  {
    scene: z.enum(SCENES, `scene: ${SCENES.join(', ')}`),
    hero: z.enum(HEROES, `hero: ${HEROES.join(', ')}`),
    friend: z.enum(HEROES, `friend: ${HEROES.join(', ')}`),
    bubble: line('Реплика героя', 120),
    lead: line('О чём урок', 200),
    rule: list(
      z.object({ left: line('Правило', 100), right: line('Правило', 100) }, 'Правило: { left, right }'),
      'Правило',
      8,
    ),
    note: line('Подсказка', 200),
    // Буквы, которые учат в уроке: ['A', 'B']. Есть только в уроках алфавита
    letters: list(line('Буква', 4), 'Буквы', 60).optional(),
    figure: lessonFigureSchema.optional(), // рисунок или окно с кодом
    world: lessonWorldSchema.optional(), // глобус, путешествие, опыты, фото — «Знания о мире»
    // Тренажёры «Развития мышления»: ['schulte', 'stroop']. Не больше двух в уроке
    trainers: z.array(z.enum(TRAINER_KEYS, 'Неизвестный тренажёр'), 'Тренажёры').max(2, 'Не больше двух тренажёров').optional(),
    calculator: lessonCalculatorSchema.optional(), // калькулятор «Бизнеса и финансов»
    studio: lessonStudioSchema.optional(), // «Мастерская» «Дизайна и творчества»
    examples: list(
      z.object(
        { text: line('Пример', 200), translation: visualTranslation, picture },
        'Пример: { text, translation, picture }',
      ),
      'Примеры',
      6,
    ),
    // Истории для чтения может не быть: в уроках «Бизнеса и финансов» её нет
    reading: z.object(
      {
        title: line('Название текста', 100),
        lines: list(
          z.object(
            { text: line('Чтение', 300), translation: visualTranslation },
            'Строка текста: { text, translation }',
          ),
          'Чтение',
          12,
        ),
      },
      'Чтение: { title, lines }',
    ).optional(),
  },
  'Укажите оформление урока',
);

const word = z.object(
  {
    word: z.string('Укажите слово').trim().min(1, 'Укажите слово').max(100, 'Не длиннее 100 символов'),
    translation: z
      .string('Укажите перевод')
      .trim()
      .min(1, 'Укажите перевод')
      .max(200, 'Не длиннее 200 символов'),
    picture: picture.optional(),
  },
  'Слово: { word, translation, picture }',
);

export const createLessonSchema = z.object(
  {
    courseId: objectId,
    title: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(150, 'Название не длиннее 150 символов'),
    // Текст храним как есть. HTML внутри Markdown отключит фронтенд при показе
    content: z
      .string('Текст урока должен быть строкой')
      .max(40000, 'Текст не длиннее 40000 символов')
      .optional(),
    images: z.array(image, 'images должен быть списком').max(20, 'Не больше 20 картинок').optional(),
    words: z.array(word, 'words должен быть списком').max(100, 'Не больше 100 слов').optional(),
    visual: visual.nullable().optional(), // null: обычный урок без оформления
    chessPosition: z
      .string('chessPosition должен быть строкой')
      .regex(FEN, 'Позиция должна быть в формате FEN')
      .nullable()
      .optional(),
    steps: lessonStepsSchema.optional(), // шаги на доске, есть только в курсе шахмат
    section: line('Раздел', 60).optional(),
    // Темы тренажёра «Ещё задачи». []: в этом уроке его нет
    practice: z
      .array(z.enum(PRACTICE_TOPICS, 'Неизвестная тема задач'), 'practice должен быть списком')
      .max(PRACTICE_TOPICS.length, `Не больше ${PRACTICE_TOPICS.length} тем`)
      .optional(),
    order: z
      .int('order должен быть целым числом')
      .min(1, 'order не меньше 1')
      .max(1000, 'order не больше 1000')
      .optional(),
  },
  NOT_JSON,
);

// Перенести урок в другой курс нельзя
export const updateLessonSchema = makeUpdateSchema(createLessonSchema.omit({ courseId: true }));

// Урок целиком, вместе с тестом и заданиями. Почти все поля обязательны:
// если тест забыли прислать, он не должен молча удалиться.
// test: null — теста нет. У нового задания нет _id
const lessonFields = createLessonSchema.omit({ courseId: true, order: true }).required();

export const lessonEditorSchema = z.object(
  {
    ...lessonFields.shape,
    // Не прислали — оформление останется прежним. Убрать его можно только явно: visual: null
    visual: createLessonSchema.shape.visual,
    practice: createLessonSchema.shape.practice, // не прислали — темы останутся прежними
    steps: createLessonSchema.shape.steps,
    section: createLessonSchema.shape.section,
    version: z.int('Укажите version урока').min(1, 'version не меньше 1'),
    test: createTestSchema.omit({ lessonId: true }).nullable(),
    assignments: z
      .array(
        createAssignmentSchema.omit({ lessonId: true }).extend({ _id: objectId.optional() }),
        'Укажите список заданий',
      )
      .max(10, 'Не больше 10 заданий'),
  },
  NOT_JSON,
);

export const lessonQuerySchema = z.object({ courseId: objectId, ...pagination });
