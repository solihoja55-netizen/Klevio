import mongoose from 'mongoose';

const { Schema } = mongoose;

// Группа одной лиги на одну неделю. Размер и правила лежат в config/leagues.js
const leagueGroupSchema = new Schema({
  week: { type: String, required: true }, // понедельник, например 2026-12-28
  league: { type: String, required: true },
  number: { type: Number, required: true }, // 1, 2, 3… внутри недели и лиги
  count: { type: Number, default: 0 }, // сколько мест занято
  closedAt: { type: Date, default: null }, // когда подвели итоги
});

// Два ученика сразу не создадут две одинаковые группы
leagueGroupSchema.index({ week: 1, league: 1, number: 1 }, { unique: true });
leagueGroupSchema.index({ closedAt: 1, week: 1 });

export const LeagueGroup = mongoose.model('LeagueGroup', leagueGroupSchema);
