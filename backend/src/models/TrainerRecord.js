import mongoose from 'mongoose';

const { Schema } = mongoose;

// Лучший результат ученика в тренажёре и сколько наград он получил сегодня
const trainerRecordSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    trainer: { type: String, required: true },
    best: { type: Number, default: null },
    day: { type: String, default: null }, // за какой день считаем награды, например 2026-12-25
    plays: { type: Number, default: 0 }, // наград за игру сегодня
    records: { type: Number, default: 0 }, // наград за рекорд сегодня
  },
  { timestamps: true },
);

trainerRecordSchema.index({ userId: 1, trainer: 1 }, { unique: true });

export const TrainerRecord = mongoose.model('TrainerRecord', trainerRecordSchema);
