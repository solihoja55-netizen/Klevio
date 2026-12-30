import crypto from 'node:crypto';
import { isIP } from 'node:net';
import { env } from '../config/env.js';
import { verifyAccessToken } from '../services/tokenService.js';

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest();
}

// Обычное === работает чуть дольше, когда совпало больше символов, и секрет можно подбирать по времени.
// timingSafeEqual требует одинаковую длину, поэтому сравниваем хеши: они всегда по 32 байта
function isProxySecretValid(secret) {
  return Boolean(env.proxySecret && secret) && crypto.timingSafeEqual(sha256(secret), sha256(env.proxySecret));
}

// Запрос через наш Next.js приносит IP посетителя в отдельном заголовке.
// Верим ему только вместе с секретом, иначе берём IP, который определил Express по TRUST_PROXY_HOPS
function getClientIp(req) {
  const forwardedIp = req.get('X-Klevio-Client-IP');

  if (isIP(forwardedIp ?? '') && isProxySecretValid(req.get('X-Klevio-Proxy-Secret'))) {
    return forwardedIp;
  }
  return req.ip;
}

// Поддельный или просроченный токен не ошибка: такой посетитель просто считается гостем
function getUserIdFromToken(req) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return null;
  }
  try {
    return verifyAccessToken(token).userId;
  } catch {
    return null;
  }
}

// Узнаёт, кого считать в лимитах. Базу не трогает, чтобы лишние запросы стоили дёшево.
// Для проверки прав limiterUserId не подходит, для этого есть requireAuth
export function identifyClient(req, res, next) {
  req.clientIp = getClientIp(req);
  req.limiterUserId = getUserIdFromToken(req);
  next();
}
