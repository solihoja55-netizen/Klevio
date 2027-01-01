// Правила лиг без базы: неделя, места, кто поднимется и кто опустится
import {
  LEAGUE_DOWN,
  LEAGUE_REWARDS,
  LEAGUE_TIME_ZONE,
  LEAGUE_UP,
  LEAGUES,
} from '../config/leagues.js';
import { addDays, localDay, startOfLocalDay } from './timeZone.js';

// Неделя, в которую попадает date. key — дата её понедельника, например 2026-12-28
export function getWeek(date = new Date()) {
  const today = localDay(date, LEAGUE_TIME_ZONE);
  const sinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // у воскресенья номер 0
  return weekOf(addDays(today, -sinceMonday));
}

export function weekOf(key) {
  return {
    key,
    startsAt: startOfLocalDay(key, LEAGUE_TIME_ZONE),
    endsAt: startOfLocalDay(addDays(key, 7), LEAGUE_TIME_ZONE),
  };
}

// Лигу убрали из настроек — считаем, что ученик в первой
function getIndex(key) {
  return Math.max(0, LEAGUES.findIndex((league) => league.key === key));
}

export function findLeague(key) {
  return LEAGUES[getIndex(key)];
}

const STEPS = { up: 1, stay: 0, down: -1 };

// Соседняя лига по итогу недели
export function moveLeague(key, result) {
  return LEAGUES[getIndex(key) + STEPS[result]].key;
}

// У первых лига растёт, но только если есть очки. Последние опускаются, кроме тех, кто попал
// в первые места: в маленькой группе эти зоны иначе наложились бы друг на друга
function getResult({ place, points }, size, league) {
  const index = getIndex(league);
  if (place <= LEAGUE_UP) {
    return points > 0 && index < LEAGUES.length - 1 ? 'up' : 'stay';
  }
  return place > size - LEAGUE_DOWN && index > 0 ? 'down' : 'stay';
}

// Расставляет группу по местам. members: [{ points, reachedAt, … }].
// При равных очках выше тот, кто набрал их раньше, поэтому одинаковых мест нет
export function rankMembers(members, league) {
  return members
    .toSorted((a, b) => b.points - a.points || a.reachedAt - b.reachedAt)
    .map((member, i) => {
      const place = i + 1;
      return {
        ...member,
        place,
        result: getResult({ place, points: member.points }, members.length, league),
        reward: member.points > 0 ? (LEAGUE_REWARDS[i] ?? 0) : 0,
      };
    });
}
