import mongoose from 'mongoose';

const { Schema } = mongoose;

const DELETE_AFTER_SECONDS = 60 * 60; // дольше, чем живёт сессия: старые записи больше не нужны

// Одна игра в тренажёре. Время начала ставит сервер, поэтому подделать его в браузере нельзя
const trainerSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  trainer: { type: String, required: true },
  // TTL-индекс: MongoDB сама удалит запись
  startedAt: { type: Date, required: true, expires: DELETE_AFTER_SECONDS },
  used: { type: Boolean, default: false }, // результат уже отправлен
});

export const TrainerSession = mongoose.model('TrainerSession', trainerSessionSchema);
