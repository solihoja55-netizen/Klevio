const MINUTE = 60 * 1000;

// Подтверждение почты
export const CODE_LIFETIME_MS = 15 * MINUTE;
export const CODE_MAX_ATTEMPTS = 5; // столько раз можно ошибиться, потом нужен новый код
export const CODE_RESEND_MS = MINUTE; // не чаще одного письма в минуту
export const CODE_MAX_PER_HOUR = 5; // и не больше пяти за час, вместе с первым

// Сброс пароля
export const RESET_LIFETIME_MS = 30 * MINUTE;

// Через столько дней неподтверждённый аккаунт без занятий может удалить скрипт
export const UNCONFIRMED_DAYS = 7;
