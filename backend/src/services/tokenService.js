import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { AppError } from '../utils/AppError.js';

export const REFRESH_TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000; // 7 дней

const JWT_ALGORITHM = 'HS256';

// Две вкладки могут отправить один и тот же токен почти одновременно.
// Повтор в течение этого времени не считаем кражей.
const REUSE_GRACE_MS = 10 * 1000;

// Токен случайный и длинный, подобрать его нельзя.
// Поэтому хватает быстрого SHA-256, медленный argon2 нужен только для паролей.
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Версия пароля лежит в токене. Пароль сбросили — версия другая, и старый токен не подойдёт
export function getPasswordVersion({ passwordChangedAt }) {
  return passwordChangedAt?.getTime() ?? 0;
}

export function createAccessToken(user) {
  return jwt.sign({ pv: getPasswordVersion(user) }, env.jwtAccessSecret, {
    algorithm: JWT_ALGORITHM,
    subject: String(user._id), // поле sub: кому выдан токен
    expiresIn: '15m',
  });
}

// Возвращает { userId, passwordVersion } или бросает ошибку 401
export function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, env.jwtAccessSecret, { algorithms: [JWT_ALGORITHM] });
    // У токенов, выданных до появления сброса пароля, версии нет
    return { userId: payload.sub, passwordVersion: payload.pv ?? 0 };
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

function invalidRefreshToken() {
  return new AppError(401, 'INVALID_REFRESH_TOKEN', 'Сессия истекла, войдите снова');
}

// Отзывает токен и возвращает id его владельца. Каждый токен срабатывает один раз.
export async function useRefreshToken(token) {
  // Подделанная cookie может превратиться в объект, нам нужна только строка
  if (typeof token !== 'string' || !token) {
    throw invalidRefreshToken();
  }

  const tokenHash = hashToken(token);
  const now = new Date();

  // Поиск и отзыв — одна операция в базе. Если придут два запроса сразу,
  // сработает только один: второй уже не найдёт revokedAt: null.
  // trusted: этот оператор написали мы сами, sanitizeFilter его пропустит
  const active = await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: mongoose.trusted({ $gt: now }) },
    { revokedAt: now },
  );

  if (active) {
    return active.userId;
  }

  // Не сработало. Выясняем, был ли этот токен уже использован
  const used = await RefreshToken.findOne({ tokenHash });

  if (used?.revokedAt && now - used.revokedAt > REUSE_GRACE_MS) {
    // Старый токен пришёл снова: похоже на кражу. Удаляем все сессии.
    // Именно удаляем: иначе другое устройство со своим отозванным токеном
    // снова вызвало бы тревогу и закрыло новую сессию.
    await RefreshToken.deleteMany({ userId: used.userId });
  }

  throw invalidRefreshToken();
}

// Для выхода. Если токена нет или он уже отозван, ничего не делаем
export async function revokeRefreshToken(token) {
  if (typeof token !== 'string' || !token) {
    return;
  }

  await RefreshToken.updateOne(
    { tokenHash: hashToken(token), revokedAt: null },
    { revokedAt: new Date() },
  );
}
