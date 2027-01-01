import mongoose from 'mongoose';
import { CHESS_START_RATING } from '../config/chess.js';

const { Schema } = mongoose;

// Шахматы одного ученика: рейтинг, счётчики и задача, которую он решает сейчас
const chessProfileSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  rating: { type: Number, default: CHESS_START_RATING },
  best: { type: Number, default: CHESS_START_RATING },
  tried: { type: Number, default: 0 }, // сколько задач закончено
  solved: { type: Number, default: 0 }, // из них решено

  games: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  bestLevel: { type: Number, default: 0 }, // самый сильный побеждённый уровень, 0 — побед ещё нет

  // Партии с другими учениками. Они ни на что не влияют, поэтому считаются отдельно
  friendGames: { type: Number, default: 0 },
  friendWins: { type: Number, default: 0 },
  matchAt: { type: Date, default: null }, // последняя проверка лимита партий

  // Сколько сделано за день (UTC): от этого зависят награды
  day: { type: String, default: null },
  solvedToday: { type: Number, default: 0 },
  paidWinsToday: { type: Number, default: 0 },

  // Текущая задача. played: сколько ходов решения уже на доске, вместе с ходом соперника
  puzzleId: { type: String, default: null },
  played: { type: Number, default: 1 },
  // Прошлый ход и ответ на него: повторная отправка получит его же
  last: {
    type: new Schema({ puzzleId: String, played: Number, result: Schema.Types.Mixed }, { _id: false }),
    default: null,
  },
});

export const ChessProfile = mongoose.model('ChessProfile', chessProfileSchema);
