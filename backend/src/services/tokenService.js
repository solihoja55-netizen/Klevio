import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { AppError } from '../utils/AppError.js';

export const REFRESH_TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000; // 7 дней

const JWT_ALGORITHM = 'HS256';

// Токен случайный и длинный, подобрать его нельзя.
// Поэтому хватает быстрого SHA-256, медленный argon2 нужен только для паролей.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createAccessToken(userId) {
  return jwt.sign({}, env.jwtAccessSecret, {
    algorithm: JWT_ALGORITHM,
    subject: String(userId), // поле sub: кому выдан токен
    expiresIn: '15m',
  });
}

// Возвращает id пользователя или бросает ошибку 401
export function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, env.jwtAccessSecret, { algorithms: [JWT_ALGORITHM] });
    return payload.sub;
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Токен недействителен или истёк');
  }
}

// Сам токен отдаём клиенту, в базу пишем только хеш
export async function createRefreshToken(userId) {
  const token = crypto.randomBytes(32).toString('base64url');

  await RefreshToken.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_LIFETIME_MS),
  });

  return token;
}
