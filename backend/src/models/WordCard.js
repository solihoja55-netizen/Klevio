import mongoose from 'mongoose';

const { Schema } = mongoose;

// Одно слово в колоде повторения. Перевод и картинку не копируем, они лежат в уроке:
// исправит их админ — ученик увидит исправленное
const wordCardSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true }, // где слово встретилось впервые
  word: { type: String, required: true },
  stage: { type: Number, default: 1 }, // этап, считая с 1 (config/review.js)
  // Когда спросить снова: дата по часам ученика, 2026-12-31. null — слово выучено
  dueDay: { type: String, default: null },
  reviewedAt: { type: Date, default: null }, // последний ответ. По нему считаем задания «повторить слова»
});

// Слово встречается в нескольких уроках курса, а карточка у него одна
wordCardSchema.index({ userId: 1, courseId: 1, word: 1 }, { unique: true });
wordCardSchema.index({ userId: 1, courseId: 1, dueDay: 1 });

export const WordCard = mongoose.model('WordCard', wordCardSchema);
