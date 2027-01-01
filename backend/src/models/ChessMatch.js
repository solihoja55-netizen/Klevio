import mongoose from 'mongoose';

const { Schema } = mongoose;

// Своё значение у белых и у чёрных
function bySide(type) {
  return { w: { type, default: null }, b: { type, default: null } };
}

// Партия двух учеников: от приглашения до итога. Меняет её только chessMatchService
const chessMatchSchema = new Schema({
  code: { type: String, required: true, unique: true }, // случайный, он же в ссылке
  creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  side: { type: String, enum: ['w', 'b', 'random'], required: true }, // какой цвет выбрал создатель
  time: { type: String, required: true }, // ключ из MATCH_TIMES

  status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
  inviteUntil: { type: Date, required: true },
  players: {
    w: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    b: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },

  moves: { type: [String], default: [] }, // e2e4, e7e5…
  turnAt: { type: Date, default: null }, // когда начался текущий ход
  clocks: bySide(Number), // сколько миллисекунд было у каждого к началу текущего хода
  seenAt: bySide(Date), // когда страница партии была открыта в последний раз

  drawBy: { type: String, default: null }, // кто предложил ничью и ждёт ответа
  drawMoves: bySide(Number), // сколько ходов было, когда предлагал: чаще раза за ход нельзя

  result: {
    type: new Schema({ reason: String, loser: { type: String, default: null } }, { _id: false }),
    default: null,
  },
  finishedAt: { type: Date, default: null },
  rematchBy: { type: String, default: null }, // кто зовёт на реванш
  nextCode: { type: String, default: null }, // партия-реванш

  version: { type: Number, default: 1 }, // растёт при каждом изменении: по ней сайт видит, что есть новое
  deleteAt: { type: Date, required: true, expires: 0 }, // TTL-индекс
});

chessMatchSchema.index({ creatorId: 1, status: 1 });
chessMatchSchema.index({ 'players.w': 1, status: 1 });
chessMatchSchema.index({ 'players.b': 1, status: 1 });

export const ChessMatch = mongoose.model('ChessMatch', chessMatchSchema);
