import argon2 from 'argon2';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { describeBlockTerm, isBlocked } from '../utils/block.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';
import {
  createAccessToken,
  createRefreshToken,
  revokeRefreshToken,
  useRefreshToken,
  verifyAccessToken,
} from './tokenService.js';
import { checkRegion } from './userService.js';

// Хеш для случая, когда email не найден. Пароль всё равно проверяем,
// чтобы по времени ответа нельзя было узнать, есть ли такой email.
const fakePasswordHash = await argon2.hash('fake-password');

async function createSession(user) {
  return {
    user: await user.populate(EQUIPPED_ITEMS), // такой же ответ, как у GET /users/me
    accessToken: createAccessToken(user._id),
    refreshToken: await createRefreshToken(user._id),
  };
}

export async function registerUser({ name, email, password, country, region }) {
  checkRegion(country, region);
  const passwordHash = await argon2.hash(password);
  let user;

  try {
    // role не передаём: модель сама поставит 'user'
    user = await User.create({ name, email, passwordHash, country, region });
  } catch (error) {
    if (isDuplicateKey(error, 'email')) {
      throw new AppError(409, 'EMAIL_TAKEN', 'Этот email уже занят');
    }
    throw error;
  }

  return createSession(user);
}

function accountBlocked(status, { block }) {
  const text = `Аккаунт заблокирован ${describeBlockTerm(block)}. Причина: ${block.reason}`;
  return new AppError(status, 'ACCOUNT_BLOCKED', text, {
    reason: block.reason,
    until: block.until,
  });
}

export async function loginUser({ email, password }) {
  // passwordHash скрыт в модели, здесь просим его явно
  const user = await User.findOne({ email }).select('+passwordHash');
  const isPasswordCorrect = await argon2.verify(user?.passwordHash ?? fakePasswordHash, password);

  // Ошибка одна и та же, чтобы не подсказать, что именно неверно
  if (!user || !isPasswordCorrect) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
  }
  // Только после верного пароля: чужой человек не узнает, что аккаунт заблокирован
  if (isBlocked(user)) {
    throw accountBlocked(403, user);
  }

  return createSession(user);
}

// Меняем старый Refresh Token на новую пару токенов
export async function refreshSession(refreshToken) {
  const userId = await useRefreshToken(refreshToken);
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Сессия истекла, войдите снова');
  }
  if (isBlocked(user)) {
    throw accountBlocked(401, user); // 401: сайт закроет сессию и покажет вход
  }

  return createSession(user);
}

export async function logoutUser(refreshToken) {
  await revokeRefreshToken(refreshToken);
}

export async function getUserByAccessToken(token) {
  const user = await User.findById(verifyAccessToken(token));

  // Токен ещё действует, но пользователя уже удалили
  if (!user) {
    throw new AppError(401, 'INVALID_TOKEN', 'Токен недействителен или истёк');
  }
  // Проверяем при каждом запросе, поэтому блокировка действует сразу, а не через 15 минут
  if (isBlocked(user)) {
    throw accountBlocked(401, user);
  }

  return user;
}
