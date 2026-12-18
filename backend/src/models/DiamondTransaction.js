import mongoose from 'mongoose';

const { Schema } = mongoose;

// История: за что начислены или потрачены алмазы
const diamondTransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true }, // больше 0 начисление, меньше 0 трата
    reason: { type: String, enum: ['daily', 'test', 'puzzle', 'purchase'], required: true },
    sourceId: { type: Schema.Types.ObjectId, default: null }, // например, id попытки
    // unique не даст выдать одну и ту же награду дважды
    key: { type: String, required: true, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const DiamondTransaction = mongoose.model('DiamondTransaction', diamondTransactionSchema);
