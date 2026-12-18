const DAY_MS = 24 * 60 * 60 * 1000;

// День начинается в 00:00 по UTC, для всех учеников одинаково

// Дата текстом, например 2026-12-16
export function dayKey(now) {
  return now.toISOString().slice(0, 10);
}

export function startOfDay(now) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function nextDay(now) {
  return new Date(startOfDay(now).getTime() + DAY_MS);
}

// Сколько дней прошло с 1970 года: каждый день на один больше
export function dayNumber(now) {
  return Math.floor(now.getTime() / DAY_MS);
}
