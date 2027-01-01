import mongoose from 'mongoose';

const { Schema } = mongoose;

// Законченная партия с компьютером. Храним только последние (CHESS_GAMES_KEPT)
const chessGameSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  gameId: { type: String, required: true }, // создаёт браузер: повтор запроса не запишет партию дважды
  level: { type: Number, required: true }, // уровень соперника, с 1
  color: { type: String, enum: ['w', 'b'], required: true }, // за кого играл ученик
  moves: { type: [String], required: true }, // e2e4, e7e5…
  outcome: { type: String, enum: ['win', 'loss', 'draw'], required: true },
  reason: { type: String, required: true }, // mate, resign, time, stalemate…
  diamonds: { type: Number, default: 0 },
  at: { type: Date, required: true },
});

chessGameSchema.index({ userId: 1, gameId: 1 }, { unique: true });
chessGameSchema.index({ userId: 1, at: -1 });

export const ChessGame = mongoose.model('ChessGame', chessGameSchema);
