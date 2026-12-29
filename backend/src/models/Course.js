import mongoose from 'mongoose';
import { ALL_LEVELS, COURSE_STATUSES, TRACK_CODES } from '../utils/courseOptions.js';
import { addTranslations } from '../utils/translations.js';

const { Schema } = mongoose;

// С какого урока начать: «9 класс» → 41. Номер урока считается с 1, как его видит ученик
const startPointSchema = new Schema(
  { label: { type: String, required: true }, lesson: { type: Number, required: true } },
  { _id: false },
);

const courseSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    // Значок на карточке, эмодзи. У языков и шахмат null: там есть флаг и уровень
    icon: { type: String, default: null },
    // Предмет внутри раздела, например «Физика». null — курс стоит в разделе сам по себе
    subject: { type: String, default: null },
    // Направление: код языка или chess. У обычных курсов null
    track: { type: String, enum: [...TRACK_CODES, null], default: null },
    level: { type: String, enum: ALL_LEVELS, required: true },
    status: { type: String, enum: COURSE_STATUSES, default: 'soon' },
    // Есть только у языковых курсов, заполняет courseService
    country: { type: String, default: null },
    flag: { type: String, default: null },
    // Пустой список — курс начинают только с первого урока
    startPoints: { type: [startPointSchema], default: [] },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Пара track + level не повторяется.
// Индекс частичный: обычные курсы (track: null) в него не попадают
courseSchema.index(
  { track: 1, level: 1 },
  { unique: true, partialFilterExpression: { track: { $type: 'string' } } },
);

addTranslations(courseSchema, { description: String });

export const Course = mongoose.model('Course', courseSchema);
