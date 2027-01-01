import mongoose from 'mongoose';

const { Schema } = mongoose;

// Задача из открытой базы Lichess (лицензия CC0). Загружает их npm run import-puzzles
const chessPuzzleSchema = new Schema({
  _id: { type: String, required: true }, // номер задачи на Lichess
  fen: { type: String, required: true }, // позиция перед ходом соперника
  // Ходы по очереди: первый делает соперник, дальше ученик, соперник, ученик…
  moves: { type: [String], required: true },
  rating: { type: Number, required: true, index: true },
  themes: { type: [String], required: true }, // ключи из config/chess.js
  isDaily: { type: Boolean, default: false }, // подходит для задачи дня и главной страницы
});

chessPuzzleSchema.index({ isDaily: 1, _id: 1 });

export const ChessPuzzle = mongoose.model('ChessPuzzle', chessPuzzleSchema);
