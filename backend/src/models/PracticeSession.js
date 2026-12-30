import mongoose from 'mongoose';

const { Schema } = mongoose;

// Тренажёр «Ещё задачи» одного урока у одного ученика
const practiceSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  level: { type: Number, default: 1 }, // сложность, от 1 до 3
  row: { type: Number, default: 0 }, // сколько верных ответов подряд
  taskId: { type: Schema.Types.ObjectId, required: true },
  // Текущая задача вместе с ответом и решением. Их ученику до ответа не отправляем
  task: { type: Schema.Types.Mixed, required: true },
  // Прошлая задача и её результат: повторная отправка получит его же
  last: { type: new Schema({ taskId: Schema.Types.ObjectId, result: Schema.Types.Mixed }, { _id: false }), default: null },
});

// Две вкладки решают одну и ту же задачу
practiceSessionSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const PracticeSession = mongoose.model('PracticeSession', practiceSessionSchema);
