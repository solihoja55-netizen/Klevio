import mongoose from 'mongoose';

const { Schema } = mongoose;

// Сколько секунд человек провёл на сайте за день
const activityDaySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  day: { type: String, required: true }, // 2026-12-18, день начинается в 00:00 UTC
  seconds: { type: Number, default: 0, min: 0 },
});

// Одна запись на день у каждого пользователя
activityDaySchema.index({ userId: 1, day: 1 }, { unique: true });

export const ActivityDay = mongoose.model('ActivityDay', activityDaySchema);
