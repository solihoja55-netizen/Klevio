// Настройки достижений. Пороги и награды меняйте здесь: сервер и сайт берут их отсюда.
// key менять нельзя: по нему в базе записано, кто что получил

// Алмазы за один значок. Приходят сами, один раз
export const ACHIEVEMENT_REWARDS = { bronze: 5, silver: 15, gold: 40 };

// Группы: kind — что считаем (services/achievementCounts.js), icon — рисунок на сайте,
// levels — [сколько нужно, металл], от меньшего к большему
const GROUPS = [
  { kind: 'lessons', icon: 'book', levels: [[1, 'bronze'], [10, 'bronze'], [50, 'silver'], [200, 'gold']] },
  { kind: 'courses', icon: 'cap', levels: [[1, 'bronze'], [3, 'silver'], [10, 'gold']] },
  { kind: 'streak', icon: 'flame', levels: [[3, 'bronze'], [7, 'bronze'], [30, 'silver'], [100, 'gold']] },
  { kind: 'perfect', icon: 'target', levels: [[1, 'bronze'], [10, 'silver'], [50, 'gold']] },
  { kind: 'words', icon: 'cards', levels: [[50, 'bronze'], [200, 'silver'], [1000, 'gold']] },
  { kind: 'practice', icon: 'calc', levels: [[25, 'bronze'], [100, 'silver'], [500, 'gold']] },
  { kind: 'quests', icon: 'list', levels: [[10, 'bronze'], [50, 'silver']] },
  { kind: 'control', icon: 'paper', levels: [[1, 'bronze'], [10, 'silver'], [30, 'gold']] },
  { kind: 'chessWins', icon: 'pawn', levels: [[1, 'bronze']] },
  { kind: 'chessLevel', icon: 'crown', levels: [[5, 'gold']] }, // target — уровень компьютера
  { kind: 'chessRating', icon: 'knight', levels: [[1200, 'silver'], [1600, 'gold']] },
  { kind: 'categories', icon: 'compass', levels: [[3, 'bronze'], [5, 'silver']] },
];

// Пройден языковой уровень целиком, в любом языке. Здесь считаем проценты курса
const LANGUAGE_LEVELS = [['A1', 'bronze'], ['A2', 'silver'], ['B1', 'gold']];

// Плоский список значков: { key, kind, icon, metal, target, reward }, у языков ещё level.
// Пример key: lessons-10, language-A1
export const ACHIEVEMENTS = [
  ...GROUPS.flatMap(({ kind, icon, levels }) =>
    levels.map(([target, metal]) => ({
      key: `${kind}-${target}`,
      kind,
      icon,
      metal,
      target,
      reward: ACHIEVEMENT_REWARDS[metal],
    })),
  ),
  ...LANGUAGE_LEVELS.map(([level, metal]) => ({
    key: `language-${level}`,
    kind: 'language',
    icon: 'speech',
    metal,
    level,
    target: 100,
    reward: ACHIEVEMENT_REWARDS[metal],
  })),
];
