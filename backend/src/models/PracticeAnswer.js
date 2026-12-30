import mongoose from 'mongoose';

const { Schema } = mongoose;

const DELETE_AFTER_SECONDS = 7 * 24 * 60 * 60; // нужен только для награды и заданий дня

// Верно решённая задача. Неверные ответы не записываем
const practiceAnswerSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  day: { type: String, required: true }, // день по UTC: 2026-12-30
  number: { type: Number, required: true }, // какая по счёту за этот день, с 1
  // TTL-индекс: MongoDB сама удалит запись
  at: { type: Date, required: true, expires: DELETE_AFTER_SECONDS },
});

// Две задачи, решённые одновременно в разных уроках, не получат один номер, а значит и одну награду
practiceAnswerSchema.index({ userId: 1, day: 1, number: 1 }, { unique: true });

export const PracticeAnswer = mongoose.model('PracticeAnswer', practiceAnswerSchema);
