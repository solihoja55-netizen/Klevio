import mongoose from 'mongoose';
import { ALL_LEVELS, COURSE_STATUSES, LANGUAGE_CODES } from '../utils/courseOptions.js';

const { Schema } = mongoose;

const courseSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    // Код языка. У обычных курсов null
    language: { type: String, enum: [...LANGUAGE_CODES, null], default: null },
    level: { type: String, enum: ALL_LEVELS, required: true },
    status: { type: String, enum: COURSE_STATUSES, default: 'soon' },
    // Есть только у языковых курсов, заполняет courseService
    country: { type: String, default: null },
    flag: { type: String, default: null },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Пара language + level не повторяется.
// Индекс частичный: курсы без языка (language: null) в него не попадают
courseSchema.index(
  { language: 1, level: 1 },
  { unique: true, partialFilterExpression: { language: { $type: 'string' } } },
);

export const Course = mongoose.model('Course', courseSchema);
