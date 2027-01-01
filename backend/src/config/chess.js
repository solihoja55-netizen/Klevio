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

// ——— Партия с другом по ссылке ———

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

// Контроль времени: сколько у каждого на партию и сколько добавляется за ход. null — без часов
export const MATCH_TIMES = {
  none: null,
  10: { start: 10 * MINUTE_MS, bonus: 0 },
  5: { start: 5 * MINUTE_MS, bonus: 0 },
  '3+2': { start: 3 * MINUTE_MS, bonus: 2000 },
};
// Сайт узнаёт о ходе соперника опросом раз в секунду, поэтому первая секунда каждого хода бесплатная
export const MATCH_FREE_MS = 1000;

export const MATCH_INVITE_MS = 24 * HOUR_MS; // сколько живёт приглашение
export const MATCH_MAX_INVITES = 10; // открытых приглашений у одного ученика
export const MATCH_MAX_ACTIVE = 20; // начатых партий у одного ученика

// Соперник не ходит столько времени — можно забрать победу
export const MATCH_AWAY_MS = 3 * MINUTE_MS;
export const MATCH_AWAY_SLOW_MS = 24 * HOUR_MS; // в партии без часов

// Потом MongoDB сама удалит запись. Законченные партии к этому времени уже лежат в истории
export const MATCH_KEEP_INVITE_MS = 7 * 24 * HOUR_MS;
export const MATCH_KEEP_MS = 30 * 24 * HOUR_MS; // после последнего хода
export const MATCH_REMATCH_MS = 24 * HOUR_MS; // сколько после партии можно звать на реванш
