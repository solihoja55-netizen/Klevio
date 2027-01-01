import mongoose from 'mongoose';

import { addTranslations } from '../utils/translations.js';
import { SCENES } from '../utils/visualOptions.js';
import { HEROES } from './User.js';

const { Schema } = mongoose;

// Строка текста с переводом. Картинка — эмодзи
const translated = { text: String, translation: String };

// Оформление страницы урока: сцена с героями, правило, примеры и чтение.
// Длины строк и размеры списков проверяет lessonValidator
const visualSchema = new Schema(
  {
    scene: { type: String, enum: SCENES },
    hero: { type: String, enum: HEROES },
    friend: { type: String, enum: HEROES },
    bubble: String, // что говорит герой. *Звёздочками* выделено главное
    lead: String, // о чём урок, одной фразой
    rule: [new Schema({ left: String, right: String }, { _id: false })],
    note: String, // что важно запомнить
    // Буквы урока. default: undefined — в остальных уроках пустой список не появится
    letters: { type: [String], default: undefined },
    // Рисунок или код: { type: "grid", rows, … }. У каждого вида свои поля, их проверяет lessonFigureValidator
    figure: Schema.Types.Mixed,
    // Глобус, путешествие, опыты и фото уроков «Знаний о мире». Поля проверяет lessonWorldValidator
    world: Schema.Types.Mixed,
    // Тренажёры уроков «Развития мышления», например ['schulte']
    trainers: { type: [String], default: undefined },
    examples: [new Schema({ ...translated, picture: String }, { _id: false })],
    // Калькулятор «Бизнеса и финансов»: поля и формулы. Их проверяет lessonCalcValidator
    calculator: Schema.Types.Mixed,
    studio: Schema.Types.Mixed, // «Мастерская» урока дизайна, проверяется lessonStudioValidator
    // Истории может не быть. default: undefined — иначе у такого урока появится пустая история
    reading: {
      type: new Schema({ title: String, lines: [new Schema(translated, { _id: false })] }, { _id: false }),
      default: undefined,
    },
  },
  { _id: false },
);

// _id: false — картинкам и словам отдельные id не нужны
const imageSchema = new Schema({ url: String, alt: String }, { _id: false });
// picture — эмодзи или короткая надпись, её может не быть
const wordSchema = new Schema(
  { word: String, translation: String, picture: String },
  { _id: false },
);

const lessonSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    content: { type: String, default: '' }, // текст урока в Markdown
    images: [imageSchema],
    words: [wordSchema],
    visual: { type: visualSchema, default: null }, // null: урок показываем обычным текстом
    chessPosition: { type: String, default: null }, // расстановка фигур в формате FEN
    // Шаги на доске в уроке шахмат: позиция, задание и верные ходы (utils/chessSteps.js).
    // Их проверяет lessonStepValidator
    steps: { type: [Schema.Types.Mixed], default: undefined },
    section: String, // раздел курса, например «Тактика». Уроки с одним разделом идут подряд
    order: { type: Number, required: true }, // номер урока в курсе
    // Темы тренажёра «Ещё задачи», их выбрал админ. Поля нет — темы из config/practice.js, [] — тренажёр выключен
    practice: { type: [String], default: undefined },
    // Урока больше нет в курсе, но ученики его проходили. Ученикам он не виден
    isArchived: { type: Boolean, default: false },
    importHash: String, // каким урок пришёл из файла. Отпечаток другой — урок менял админ
    // Растёт при каждом сохранении. По нему видно, что урок не изменили в другой вкладке
    version: { type: Number, default: 1 },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Уроки всегда ищем по курсу и сортируем по номеру
lessonSchema.index({ courseId: 1, order: 1 });

// default: undefined — если из базы взяли только название, пустые списки не появятся
addTranslations(lessonSchema, {
  title: String,
  content: String,
  images: { type: [imageSchema], default: undefined },
  words: { type: [wordSchema], default: undefined },
  visual: visualSchema,
});

// Условие для запросов: уроки, которые сейчас есть в курсе
export function notArchived() {
  return { isArchived: mongoose.trusted({ $ne: true }) };
}

export const Lesson = mongoose.model('Lesson', lessonSchema);
