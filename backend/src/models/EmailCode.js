import mongoose from 'mongoose';

const { Schema } = mongoose;

// Код подтверждения почты. У ученика одна запись: новый код заменяет старый
const emailCodeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  codeHash: { type: String, required: true }, // сам код есть только в письме
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 }, // сколько раз ввели неверно
  sentAt: { type: [Date], required: true }, // письма за последний час, для лимита
});

export const EmailCode = mongoose.model('EmailCode', emailCodeSchema);
