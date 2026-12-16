import mongoose from 'mongoose';

const { Schema } = mongoose;

const refreshTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  // Храним только хеш: украденная база не даст войти в чужой аккаунт
  tokenHash: { type: String, required: true, unique: true },
  // TTL-индекс: MongoDB сама удалит запись, когда наступит это время
  expiresAt: { type: Date, required: true, expires: 0 },
  revokedAt: { type: Date, default: null },
});

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
