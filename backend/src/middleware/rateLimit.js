import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const MINUTE = 60 * 1000;

// Счётчик свой для каждого IP. Хранится в памяти и сбрасывается при перезапуске.
function createLimiter(options) {
  return rateLimit({
    standardHeaders: 'draft-8', // сообщаем клиенту, сколько попыток осталось
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Слишком много попыток, попробуйте позже'));
    },
    ...options,
  });
}

// 5 неудачных попыток за 15 минут, успешный вход не считается
export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 5,
  skipSuccessfulRequests: true,
});

export const registerLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 5 });

// Общий лимит на весь API. У входа и регистрации есть ещё и свои, строже
export const apiLimiter = createLimiter({ windowMs: 15 * MINUTE, limit: 300 });
