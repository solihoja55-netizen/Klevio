const MINUTE_MS = 60 * 1000;

// Кто сейчас онлайн, решает сервер. Здесь только подбираем слова:
// «Онлайн», «Был 25 минут назад», «Был вчера в 18:40», «Ещё не заходил»
export function formatPresence({ isOnline, lastSeenAt }, locale) {
  const { ui, fill, plural, formatClock, formatDateTime } = locale;
  const t = ui.admin.presence;
  if (isOnline) {
    return t.online;
  }
  if (!lastSeenAt) {
    return t.never;
  }

  const date = new Date(lastSeenAt);
  // Не меньше 2: часы на компьютере могут немного спешить или отставать от серверных
  const minutes = Math.max(2, Math.floor((Date.now() - date) / MINUTE_MS));
  if (minutes < 60) {
    return plural(minutes, t.minutesAgo);
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === new Date().toDateString()) {
    return fill(t.today, { time: formatClock(date) });
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return fill(t.yesterday, { time: formatClock(date) });
  }
  return fill(t.earlier, { date: formatDateTime(date) });
}

// 4830 секунд → «1 ч 20 мин»
export function formatDuration(seconds, locale) {
  const { ui, fill } = locale;
  const t = ui.admin.presence;
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) {
    return seconds > 0 ? t.lessThanMinute : fill(t.minutes, { minutes: 0 });
  }
  const hours = Math.floor(minutes / 60);
  return [
    hours > 0 && fill(t.hours, { hours }),
    minutes % 60 > 0 && fill(t.minutes, { minutes: minutes % 60 }),
  ]
    .filter(Boolean)
    .join(' ');
}
