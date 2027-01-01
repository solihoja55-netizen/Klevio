import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const MINUTE = 60 * 1000;

// ipKeyGenerator объединяет адреса IPv6 одной сети: иначе лимит обходят, меняя адрес
function ipKey(req) {
  return `ip:${ipKeyGenerator(req.clientIp)}`;
}

// Вошедшего считаем по id, гостя по IP
function userKey(req) {
  return req.limiterUserId ? `user:${req.limiterUserId}` : ipKey(req);
}

// Счётчики хранятся в памяти и сбрасываются при перезапуске.
// req.clientIp и req.limiterUserId заранее ставит identifyClient
function createLimiter(options) {
  return rateLimit({
    standardHeaders: 'draft-8', // сообщаем клиенту, сколько попыток осталось
    legacyHeaders: false,
    keyGenerator: ipKey,
    handler: (req, res, next) => {
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Слишком много попыток, попробуйте позже'));
    },
    ...options,
  });
}

// В лимитах входа остаются только ответы 401, то есть неверный email или пароль
const onlyFailedLogins = {
  windowMs: 15 * MINUTE,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
};

// 5 неудач на пару IP + email: ошибки одного ученика не закрывают вход всему классу.
// 50 неудач на один IP: нельзя перебирать пароли, меняя email.
// Пара идёт первой, чтобы уже закрытый email не тратил общие 50 попыток
export const loginLimiters = [
  createLimiter({
    ...onlyFailedLogins,
    limit: 5,
    keyGenerator: (req) => `${ipKey(req)}|${req.body.email.toLowerCase()}`,
  }),
  createLimiter({ ...onlyFailedLogins, limit: 50 }),
];

// 40, а не меньше: класс может регистрироваться из одной школьной сети
export const registerLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 40 });

// Письма для сброса пароля: 5 в час на одну почту с любых адресов, чтобы её не завалили письмами,
// и 40 на один IP. Есть ли такая почта, лимит не знает, поэтому и по нему этого не понять
export const forgotLimiters = [
  createLimiter({
    windowMs: 60 * MINUTE,
    limit: 5,
    keyGenerator: (req) => `email:${req.body.email}`,
  }),
  createLimiter({ windowMs: 60 * MINUTE, limit: 40 }),
];

export const resetLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 40 });

// Страница партии с другом спрашивает сервер раз в секунду: это 900 запросов за 15 минут.
// Общий лимит они не тратят, у них свой, с запасом на ходы и вторую вкладку
const MATCHES = /^\/api\/v1\/chess\/matches(\/|\?|$)/;
const isMatch = (req) => MATCHES.test(req.originalUrl);

// Общий лимит на весь API. Вошедших считаем по id, гостей по IP.
// У гостей лимит выше, потому что за одним IP может быть целый класс
export const apiLimiter = createLimiter({
  skip: isMatch,
  windowMs: 15 * MINUTE,
  limit: (req) => (req.limiterUserId ? 300 : 1000),
  keyGenerator: userKey,
});

export const matchLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 2500,
  skip: (req) => !isMatch(req),
  keyGenerator: userKey,
});
