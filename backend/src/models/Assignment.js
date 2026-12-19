import mongoose from 'mongoose';
import { addTranslations } from '../utils/translations.js';

const { Schema } = mongoose;

const assignmentSchema = new Schema(
  {
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    maxScore: { type: Number, required: true },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

addTranslations(assignmentSchema, { title: String, description: String });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
