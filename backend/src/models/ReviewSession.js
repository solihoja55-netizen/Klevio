import mongoose from 'mongoose';

const { Schema } = mongoose;

const DELETE_AFTER_SECONDS = 7 * 24 * 60 * 60;

// Вопрос тренировки. correct ученику не отправляем, пока он не ответит
const questionSchema = new Schema({
  cardId: { type: Schema.Types.ObjectId, ref: 'WordCard', required: true },
  // toTranslation — выбрать перевод слова, toWord — выбрать слово по переводу
  kind: { type: String, enum: ['toTranslation', 'toWord'], required: true },
  text: { type: String, required: true },
  picture: { type: String, default: null },
  options: { type: [String], required: true },
  correct: { type: Number, required: true }, // номер верного варианта, считая с 0
  answer: { type: Number, default: null }, // что выбрал ученик. null — ещё не отвечал
});

// Тренировка «Повторить слова»
const reviewSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  questions: [questionSchema],
  isActive: { type: Boolean, default: true }, // false — ответили на все вопросы
  learned: { type: Number, default: 0 }, // сколько слов стали выученными
  diamonds: { type: Number, default: 0 }, // сколько начислено
  // TTL-индекс: через неделю MongoDB сама удалит запись
  startedAt: { type: Date, required: true, expires: DELETE_AFTER_SECONDS },
});

// В курсе одна незаконченная тренировка: две вкладки продолжат одну и ту же
reviewSessionSchema.index(
  { userId: 1, courseId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } },
);

export const ReviewSession = mongoose.model('ReviewSession', reviewSessionSchema);
