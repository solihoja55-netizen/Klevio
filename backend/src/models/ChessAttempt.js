import mongoose from 'mongoose';

const { Schema } = mongoose;

// Законченная задача. Нужна, чтобы не дать её второй раз, и для заданий дня
const chessAttemptSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  puzzleId: { type: String, required: true },
  isSolved: { type: Boolean, required: true },
  rating: { type: Number, required: true }, // рейтинг ученика после неё
  at: { type: Date, required: true },
});

chessAttemptSchema.index({ userId: 1, puzzleId: 1 }, { unique: true });
chessAttemptSchema.index({ userId: 1, at: 1 });

export const ChessAttempt = mongoose.model('ChessAttempt', chessAttemptSchema);
