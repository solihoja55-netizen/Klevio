import mongoose from 'mongoose';

const { Schema } = mongoose;

// Где ученик остановился в шагах на доске одного урока
const chessStepSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  step: { type: Number, default: 0 }, // номер шага, считая с 0. Равен числу шагов — все решены
  fen: { type: String, default: null }, // позиция шага. Стала другой — урок изменили, начинаем шаг заново
  moves: { type: [String], default: [] }, // уже сделанные ходы шага, вместе с ответами соперника
  mistakes: { type: Number, default: 0 }, // ошибки в этом шаге
  isDone: { type: Boolean, default: false }, // хоть раз решил все шаги. Тест открыт навсегда
  // Прошлый верный ход и ответ на него: повторная отправка получит тот же ответ
  last: {
    type: new Schema({ step: Number, played: Number, result: Schema.Types.Mixed }, { _id: false }),
    default: null,
  },
});

chessStepSessionSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const ChessStepSession = mongoose.model('ChessStepSession', chessStepSessionSchema);
