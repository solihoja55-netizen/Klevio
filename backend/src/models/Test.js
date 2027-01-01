import mongoose from 'mongoose';
import { addTranslations } from '../utils/translations.js';

const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    text: { type: String, required: true },
    fen: String, // позиция на доске к вопросу. Есть только в шахматах
    options: { type: [String], required: true },
    correct: { type: Number, required: true }, // номер правильного варианта, считая с 0
    explanation: { type: String, default: '' },
  },
  { _id: false },
);

const testSchema = new Schema(
  {
    // unique: у урока только один тест
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, unique: true },
    timeLimit: { type: Number, required: true }, // в секундах
    questions: { type: [questionSchema], required: true },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

// Номера вопросов и вариантов те же, что в оригинале, поэтому correct переводу не нужен
addTranslations(testSchema, {
  questions: {
    type: [new Schema({ text: String, options: [String], explanation: String }, { _id: false })],
    default: undefined,
  },
});

export const Test = mongoose.model('Test', testSchema);
