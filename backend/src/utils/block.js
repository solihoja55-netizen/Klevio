import mongoose from 'mongoose';

const dates = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

// Действует ли блокировка сейчас. Срок прошёл — она снимается сама, менять базу не нужно.
// until: null — навсегда
export function isBlocked(user) {
  return Boolean(user.block) && (user.block.until === null || user.block.until > new Date());
}

// То же условие для запроса к базе. $not подходит и для until: null, то есть «навсегда»
export function blockedFilter() {
  return {
    block: mongoose.trusted({ $ne: null }),
    'block.until': mongoose.trusted({ $not: { $lte: new Date() } }),
  };
}

// «до 20 декабря 2026 г. в 14:05 UTC» или «навсегда»
export function describeBlockTerm({ until }) {
  return until ? `до ${dates.format(until)} UTC` : 'навсегда';
}
