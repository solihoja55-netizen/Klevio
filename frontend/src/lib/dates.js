const days = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric' });
const times = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

const clock = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' });

// «18:40», время местное
export function formatClock(value) {
  return clock.format(new Date(value));
}

// «18 декабря 2026 г.»
export function formatDate(value) {
  return days.format(new Date(value));
}

// «18 декабря в 14:05», время местное
export function formatDateTime(value) {
  return times.format(new Date(value));
}
