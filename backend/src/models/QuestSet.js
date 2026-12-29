import mongoose from 'mongoose';

const { Schema } = mongoose;

// Одно задание. Выбирается один раз и до конца дня не меняется, вместе с наградой
const questSchema = new Schema({
  template: { type: String, required: true }, // например lessons-2
  kind: { type: String, required: true }, // что считать
  text: { type: String, required: true }, // какой текст показать
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  target: { type: Number, required: true },
  reward: { type: Number, required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  // Разделы, где ученик уже занимался: для задания «урок в новом разделе»
  knownCategories: { type: [Schema.Types.ObjectId], default: undefined },
  rewardedAt: { type: Date, default: null }, // выполнено, алмазы начислены
});

// Задания ученика на один день. courseId: null — задания дня, иначе квест этого курса
const questSetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
  day: { type: String, required: true }, // дата по часам ученика, 2026-12-18
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  quests: [questSchema],
  bonus: { type: Number, default: 0 },
  bonusAt: { type: Date, default: null },
});

// На день один набор: две вкладки не создадут два разных
questSetSchema.index({ userId: 1, courseId: 1, day: 1 }, { unique: true });
questSetSchema.index({ userId: 1, endsAt: 1 });

export const QuestSet = mongoose.model('QuestSet', questSetSchema);
