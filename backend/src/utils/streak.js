import { addDays } from './timeZone.js';

// Правила серии. Здесь только расчёт, без базы: берём серию и возвращаем новую.
// Все дни — даты по часам ученика, например 2026-12-18, поэтому их можно сравнивать как строки

const KEEP_DAYS = 8; // сколько отметок хранить: неделя и день в запас, если сменился часовой пояс

function countDays(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000));
}

// Что стало с серией к началу дня today. За каждый пропущенный день тратится одна заморозка,
// а если их не хватило, серия равна 0
export function skipMissedDays(streak, today) {
  if (streak.current === 0) {
    return streak;
  }
  const missed = countDays(streak.coveredDay, today) - 1;
  if (missed <= 0) {
    return streak;
  }
  const used = Math.min(missed, streak.freezes);
  const frozen = Array.from({ length: used }, (_, i) => addDays(streak.coveredDay, i + 1));
  return {
    ...streak,
    freezes: streak.freezes - used,
    frozenDays: [...streak.frozenDays, ...frozen].slice(-KEEP_DAYS),
    coveredDay: addDays(streak.coveredDay, used),
    current: missed > used ? 0 : streak.current,
  };
}

// Засчитывает день. Уже засчитанный или более ранний день ничего не меняет,
// поэтому, переводя часы туда и обратно, одну дату дважды не получить
export function countDay(streak, day) {
  if (streak.lastDay && day <= streak.lastDay) {
    return streak;
  }
  const ready = skipMissedDays(streak, day);
  const current = ready.current + 1;
  return {
    ...ready,
    current,
    best: Math.max(ready.best, current),
    startedDay: current === 1 ? day : ready.startedDay,
    lastDay: day,
    // День мог быть уже закрыт заморозкой, если ученик уехал на запад
    coveredDay: current > 1 && ready.coveredDay > day ? ready.coveredDay : day,
    days: [...ready.days, day].slice(-KEEP_DAYS),
  };
}
