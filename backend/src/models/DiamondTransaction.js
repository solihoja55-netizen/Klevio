import mongoose from 'mongoose';

const { Schema } = mongoose;

// История: за что начислены или потрачены алмазы
const diamondTransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true }, // больше 0 начисление, меньше 0 трата
    // trainer — тренажёр мышления, quest — задание дня, courseQuest — квест курса,
    // questBonus — выполнены все задания дня, streak — награда за серию дней,
    // streakFreeze — покупка заморозки, review — повторение слов,
    // practice — тренажёр «Ещё задачи», achievement — достижение,
    // chess — шахматные задачи, chessWin — мат компьютеру, puzzle — шахматная задача дня,
    // league — призовое место в лиге, admin — баланс исправил superAdmin
    reason: {
      type: String,
      enum: [
        'daily',
        'test',
        'puzzle',
        'trainer',
        'quest',
        'courseQuest',
        'questBonus',
        'streak',
        'streakFreeze',
        'review',
        'practice',
        'chess',
        'chessWin',
        'achievement',
        'league',
        'purchase',
        'admin',
      ],
      required: true,
    },
    sourceId: { type: Schema.Types.ObjectId, default: null }, // например, id попытки
    comment: { type: String, default: null }, // причина правки, её видит и ученик
    // unique не даст выдать одну и ту же награду дважды
    key: { type: String, required: true, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Для очков лиги: алмазы ученика за неделю
diamondTransactionSchema.index({ userId: 1, createdAt: 1 });
// Для обзора и топа за неделю
diamondTransactionSchema.index({ createdAt: -1 });

export const DiamondTransaction = mongoose.model('DiamondTransaction', diamondTransactionSchema);
