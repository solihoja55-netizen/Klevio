// Дни по часам ученика. timeZone — название пояса из браузера, например Asia/Tashkent

export function isTimeZone(timeZone) {
  try {
    new Intl.DateTimeFormat('en', { timeZone });
    return true;
  } catch {
    return false;
  }
}

// Дата у ученика: 2026-12-18
export function localDay(date, timeZone) {
  const options = { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' };
  const parts = new Intl.DateTimeFormat('en', options).formatToParts(date);
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${year}-${month}-${day}`;
}

export function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

// На сколько миллисекунд часы ученика впереди UTC
function getOffset(date, timeZone) {
  const options = {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  };
  const parts = new Intl.DateTimeFormat('en', options).formatToParts(date);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const local = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return local - Math.floor(date.getTime() / 1000) * 1000;
}

// Когда у ученика наступает 00:00 этого дня. Считаем дважды: ночью могли перевести часы
export function startOfLocalDay(day, timeZone) {
  const midnight = Date.parse(`${day}T00:00:00Z`);
  const first = midnight - getOffset(new Date(midnight), timeZone);
  return new Date(midnight - getOffset(new Date(first), timeZone));
}
