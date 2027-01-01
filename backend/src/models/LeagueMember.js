import mongoose from 'mongoose';

const { Schema } = mongoose;

// Ученик в группе лиги. Пока неделя идёт, очки здесь не хранятся: их считают по истории алмазов
const leagueMemberSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  week: { type: String, required: true },
  groupId: { type: Schema.Types.ObjectId, ref: 'LeagueGroup', required: true, index: true },
  joinedAt: { type: Date, required: true },
  // Итог недели, до него null. hidden — к концу недели ученик вышел из лиг
  result: { type: String, enum: ['up', 'stay', 'down', 'hidden', null], default: null },
  place: { type: Number, default: null },
  points: { type: Number, default: null },
  reward: { type: Number, default: 0 },
  newLeague: { type: String, default: null }, // лига после этой недели
});

// Одна группа на неделю, даже если открыто две вкладки
leagueMemberSchema.index({ userId: 1, week: 1 }, { unique: true });

export const LeagueMember = mongoose.model('LeagueMember', leagueMemberSchema);
