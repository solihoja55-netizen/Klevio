// Настройки раздела «Шахматы». Числа меняйте здесь: остальной код берёт их отсюда

// Рейтинг в задачах (Elo, формула в utils/chessRating.js)
export const CHESS_START_RATING = 800;
export const CHESS_MIN_RATING = 400; // ниже не опускаем: легче задач в базе нет
// Насколько сильно одна задача двигает рейтинг. Первые задачи — сильнее, чтобы быстрее найти свой уровень
export const CHESS_NEW_TASKS = 20;
export const CHESS_STEP_NEW = 40;
export const CHESS_STEP = 20;

// Насколько рейтинг задачи может отличаться от рейтинга ученика.
// Нет новых задач в первых границах — берём следующие
export const CHESS_RANGES = [75, 150, 300, 3000];

// Каждые 5 решённых задач: алмазы и день серии. Сколько таких наград можно получить за день
export const CHESS_PACK = 5;
export const CHESS_PACK_REWARD = 3;
export const CHESS_PACKS_PER_DAY = 3;

// Алмазы за мат компьютеру, по уровням: 1, 2, 3, 4, 5. И сколько таких побед в день их приносят
export const CHESS_WIN_REWARDS = [1, 2, 3, 4, 5];
export const CHESS_WINS_PER_DAY = 3;

// Шаги на доске в уроке: после скольких ошибок подряд показать верный ход
export const CHESS_STEP_MISTAKES = 3;

// Сколько последних партий хранить у ученика
export const CHESS_GAMES_KEPT = 20;

// Темы задач. Названия на сайте — в словаре, chess.themes
export const CHESS_THEMES = [
  'mateIn1',
  'mateIn2',
  'mateIn3',
  'backRankMate',
  'smotheredMate',
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'deflection',
  'attraction',
  'sacrifice',
  'hangingPiece',
  'trappedPiece',
  'promotion',
];

// Задача дня — мат в один ход за белых не труднее этого рейтинга
export const DAILY_PUZZLE_MAX_RATING = 1000;
