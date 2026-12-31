import mongoose from 'mongoose';

const { Schema } = mongoose;

// Полученный значок. Условия и награды лежат в config/achievements.js
const achievementSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  key: { type: String, required: true }, // например lessons-10
  at: { type: Date, required: true },
  diamonds: { type: Number, default: 0 }, // 0 — выдан за то, что сделано до появления достижений
  // Когда ученику показали сообщение. null — ещё не видел
  seenAt: { type: Date, default: null },
});

// Один значок ученик получает один раз, даже из двух вкладок
achievementSchema.index({ userId: 1, key: 1 }, { unique: true });

export const Achievement = mongoose.model('Achievement', achievementSchema);
