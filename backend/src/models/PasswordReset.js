import mongoose from 'mongoose';

const { Schema } = mongoose;

// Ссылка для сброса пароля. Использованную сразу удаляем
const passwordResetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true }, // сам токен есть только в письме
  // TTL-индекс: MongoDB сама удалит просроченную запись
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);
