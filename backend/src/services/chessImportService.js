import { readFileSync } from 'node:fs';
import { CHESS_THEMES, DAILY_PUZZLE_MAX_RATING } from '../config/chess.js';
import { ChessPuzzle } from '../models/ChessPuzzle.js';
import { playMoves } from '../utils/chessMoves.js';

const FILE = new URL('../../content/chess-puzzles.csv', import.meta.url);
const HEADER = 'id,fen,moves,rating,themes';

// Проигрывает решение и проверяет темы. Возвращает задачу или бросает ошибку
function readLine(line) {
  const [id, fen, moveText, ratingText, themeText] = line.split(',');
  const moves = moveText.split(' ');
  const themes = themeText.split(' ');
  const rating = Number(ratingText);
  // Первый ход соперника, последний — ученика
  if (!id || !Number.isInteger(rating) || moves.length % 2 !== 0) {
    throw new Error('не хватает данных');
  }
  if (themes.some((theme) => !CHESS_THEMES.includes(theme))) {
    throw new Error('неизвестная тема');
  }
  const isMate = playMoves(moves, fen).isCheckmate();
  if (themes.some((theme) => /mate/i.test(theme)) && !isMate) {
    throw new Error('тема «мат», а мата в конце нет');
  }
  const isWhite = fen.split(' ')[1] === 'b'; // первым ходит соперник
  const isDaily = themes.includes('mateIn1') && isWhite && rating <= DAILY_PUZZLE_MAX_RATING;
  return { _id: id, fen, moves, rating, themes, isDaily };
}

// Читает и проверяет весь файл. К базе не подключается. Возвращает { puzzles, problems }
export function readPuzzleFile() {
  const [header, ...lines] = readFileSync(FILE, 'utf8').trim().split(/\r?\n/);
  if (header !== HEADER) {
    throw new Error(`Первая строка файла должна быть: ${HEADER}`);
  }
  const problems = [];
  const puzzles = lines.flatMap((line, i) => {
    try {
      return [readLine(line)];
    } catch (error) {
      problems.push(`Строка ${i + 2}: ${error.message}`);
      return [];
    }
  });
  if (new Set(puzzles.map(({ _id }) => _id)).size !== puzzles.length) {
    problems.push('Есть задачи с одинаковым номером');
  }
  return { puzzles, problems };
}

const FIELDS = ['fen', 'moves', 'rating', 'themes', 'isDaily'];
const isSame = (a, b) => FIELDS.every((name) => JSON.stringify(a[name]) === JSON.stringify(b[name]));

// Что изменится в базе: { added, updated, same, extra }. extra — есть в базе, но не в файле
export async function planImport(puzzles) {
  const saved = new Map((await ChessPuzzle.find().lean()).map((puzzle) => [puzzle._id, puzzle]));
  const added = puzzles.filter(({ _id }) => !saved.has(_id));
  const updated = puzzles.filter((puzzle) => saved.has(puzzle._id) && !isSame(puzzle, saved.get(puzzle._id)));
  return {
    added,
    updated,
    same: puzzles.length - added.length - updated.length,
    extra: saved.size - (puzzles.length - added.length),
  };
}

// Ничего не удаляет: задачу, которой нет в файле, кто-то может решать прямо сейчас
export async function savePuzzles({ added, updated }) {
  const changes = [...added, ...updated].map(({ _id, ...fields }) => ({
    updateOne: { filter: { _id }, update: { $set: fields }, upsert: true },
  }));
  if (changes.length > 0) {
    await ChessPuzzle.bulkWrite(changes);
  }
}
