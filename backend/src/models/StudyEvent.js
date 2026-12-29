import mongoose from 'mongoose';

const { Schema } = mongoose;

// Журнал учёбы: ученик сдал тест или отметил урок без теста. По нему считаем задания дня.
// Пишет его только сервер, вместе с самим действием. Записи не меняются
const studyEventSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  at: { type: Date, required: true },
  isNew: { type: Boolean, required: true }, // урок пройден впервые
  isControl: { type: Boolean, default: false }, // контрольная или итоговый тест
  words: { type: Number, default: 0 }, // сколько слов в уроке
  // Результат теста. У урока без теста questions: 0
  questions: { type: Number, default: 0 },
  correct: { type: Number, default: 0 },
  mistakes: { type: Number, default: 0 },
  row: { type: Number, default: 0 }, // самая длинная цепочка верных ответов
  diamonds: { type: Number, default: 0 }, // сколько начислено за тест
}, { suppressReservedKeysWarning: true });

studyEventSchema.index({ userId: 1, at: -1 });

export const StudyEvent = mongoose.model('StudyEvent', studyEventSchema);
