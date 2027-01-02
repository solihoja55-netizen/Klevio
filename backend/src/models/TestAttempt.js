import mongoose from 'mongoose';

const { Schema } = mongoose;

// Вопрос на другом языке. Варианты стоят в том же порядке, что и в options вопроса
const translationSchema = new Schema(
  { text: String, options: [String], explanation: String },
  { _id: false },
);

// Копия вопросов теста, уже перемешанная. Правки админа её не меняют.
// _id у каждого вопроса создаётся сам, по нему ученик отвечает
const questionSchema = new Schema({
  text: { type: String, required: true },
  fen: String, // доска к вопросу, только в шахматах
  isFree: Boolean, // контрольная по шахматам: варианты не видны, ученик сам выбирает поле доски
  options: { type: [String], required: true },
  correct: { type: Number, required: true }, // номер в перемешанном списке options
  explanation: { type: String, default: '' },
  // Все языки сразу: язык можно сменить посреди теста
  translations: { type: Map, of: translationSchema },
});

const answerSchema = new Schema(
  {
    questionId: { type: Schema.Types.ObjectId, required: true },
    option: { type: Number, required: true }, // -1: выбрал поле, которого нет среди вариантов
    square: String, // выбранное поле, только у isFree
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false },
);

const testAttemptSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  testId: { type: Schema.Types.ObjectId, ref: 'Test', required: true, index: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  questions: [questionSchema],
  answers: [answerSchema],
  mistakes: { type: Number, default: 0 },
  lives: { type: Number, default: 3 },
  diamonds: { type: Number, default: 0 }, // результат по таблице: 5, 4, 3 или 0
  diamondsAdded: { type: Number, default: 0 }, // сколько реально начислено
  status: { type: String, enum: ['active', 'passed', 'failed'], default: 'active' },
  startedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
  finishedAt: { type: Date, default: null },
});

// Одна активная попытка на тест. Завершённые в индекс не попадают, их может быть много
testAttemptSchema.index(
  { userId: 1, testId: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } },
);
// Для истории попыток
testAttemptSchema.index({ userId: 1, startedAt: -1 });

export const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);
