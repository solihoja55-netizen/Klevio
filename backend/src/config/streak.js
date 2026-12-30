// Настройки серии дней. Суммы меняйте здесь: сервер и сайт берут их отсюда

// Заморозка сама спасает серию, если ученик пропустил один день
export const STREAK_FREEZE_PRICE = 10;
export const MAX_STREAK_FREEZES = 2;

// Награды за дни подряд, от меньшей к большей. Каждая один раз за серию
export const STREAK_REWARDS = [
  { days: 7, amount: 10 },
  { days: 30, amount: 50 },
  { days: 100, amount: 150 },
];
