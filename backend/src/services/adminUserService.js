import mongoose from 'mongoose';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { blockedFilter, isBlocked } from '../utils/block.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { getPresence, getTimeOnSite, getTodaySeconds, onlineFilter } from './activityService.js';
import { changeDiamonds, listTransactions } from './diamondService.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';
import { listMyCourses } from './progressService.js';
import { getUserStats } from './statsService.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function userNotFound() {
  return new AppError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
}

function isSuper(admin) {
  return admin.role === 'superAdmin';
}

// Кого видит и может заблокировать админ. Команду видит только superAdmin
function rolesFor(admin) {
  return isSuper(admin) ? ['user', 'admin', 'superAdmin'] : ['user'];
}

// Email — личные данные, он приходит только superAdmin.
// Закончившуюся блокировку не показываем: её уже нет
function toRow(user, admin) {
  const { _id, name, email, role, hero, equipped, country, region, diamonds, createdAt } = user;
  return {
    _id,
    name,
    ...(isSuper(admin) && { email }),
    role,
    hero,
    equipped,
    country,
    region,
    diamonds,
    createdAt,
    block: isBlocked(user) ? { reason: user.block.reason, until: user.block.until } : null,
  };
}

// role: 'team' — admin и superAdmin вместе
export async function listUsers({ search, role, online, blocked, page, limit }, admin) {
  const roles = role === 'team' ? ['admin', 'superAdmin'] : [role ?? rolesFor(admin)].flat();
  const filter = {
    role: mongoose.trusted({ $in: roles.filter((item) => rolesFor(admin).includes(item)) }),
    ...(online && onlineFilter()),
    ...(blocked && blockedFilter()),
  };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    // Обычный админ по email не ищет: иначе чужой адрес можно было бы подобрать по частям
    filter.$or = [{ name: pattern }, ...(isSuper(admin) ? [{ email: pattern }] : [])];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(EQUIPPED_ITEMS),
    User.countDocuments(filter),
  ]);

  const today = await getTodaySeconds(users.map(({ _id }) => _id));
  return {
    users: users.map((user) => ({
      ...toRow(user, admin),
      activity: { ...getPresence(user), today: today.get(user.id) ?? 0 },
    })),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

async function findUser(id, admin) {
  const user = await User.findOne({ _id: id, role: mongoose.trusted({ $in: rolesFor(admin) }) });
  if (!user) {
    throw userNotFound();
  }
  return user;
}

// Карточка ученика: профиль, результаты и начатые курсы
export async function getUserCard(id, admin) {
  const user = await findUser(id, admin);
  const [stats, courses, time] = await Promise.all([
    getUserStats(user),
    listMyCourses(user._id, undefined, { withRemoved: true }),
    getTimeOnSite(user._id),
    user.populate([...[EQUIPPED_ITEMS].flat(), { path: 'block.by', select: 'name' }]),
  ]);

  const row = toRow(user, admin);
  return {
    ...row,
    block: row.block && { ...row.block, at: user.block.at, by: user.block.by?.name ?? '' },
    activity: { ...getPresence(user), ...time },
    stats,
    courses: courses.map(({ course, progress }) => ({
      _id: course._id,
      title: course.title,
      percent: progress.percent,
      completed: progress.completedLessons.length,
      total: progress.total,
    })),
  };
}

export async function listUserDiamonds(id, query, admin) {
  const user = await findUser(id, admin);
  return listTransactions(user._id, query);
}

// Админ блокирует только учеников, superAdmin ещё и админов. superAdmin заблокировать нельзя никому.
// Роль стоит в самом запросе: между проверкой и записью она измениться не может
async function setBlock(id, block, admin) {
  const roles = rolesFor(admin).filter((role) => role !== 'superAdmin');
  const user = await User.findOneAndUpdate(
    { _id: id, role: mongoose.trusted({ $in: roles }) },
    { $set: { block } },
    { returnDocument: 'after' },
  );
  if (user) {
    return user;
  }
  await findUser(id, admin); // 404, если такого человека админ не видит
  throw new AppError(403, 'SUPER_ADMIN_PROTECTED', 'Заблокировать superAdmin нельзя');
}

// days: null — навсегда. Вызывать внутри транзакции
export async function blockUser(id, { reason, days }, admin) {
  const now = new Date();
  const until = days === null ? null : new Date(now.getTime() + days * DAY_MS);
  const user = await setBlock(id, { reason, until, at: now, by: admin._id }, admin);

  // Закрываем все входы. Access Token ещё жив, но его на каждом запросе проверяет getUserByAccessToken
  await RefreshToken.deleteMany({ userId: user._id });
  return user;
}

export async function unblockUser(id, admin) {
  return setBlock(id, null, admin);
}

function diamondKey(userId, requestId) {
  return `admin:${userId}:${requestId}`;
}

// Правка баланса. amount больше 0 — добавить, меньше 0 — убрать. Вызывать внутри транзакции.
// Топ не меняется: место там зависит от earned, а его дают только за учёбу
export async function adjustDiamonds(id, { amount, reason, requestId }, session) {
  const user = await User.findOne({ _id: id, role: 'user' }).select('name');
  if (!user) {
    throw userNotFound();
  }

  try {
    const diamonds = await changeDiamonds(
      {
        userId: user._id,
        amount,
        reason: 'admin',
        comment: reason,
        key: diamondKey(user._id, requestId),
      },
      session,
    );
    return { _id: user._id, name: user.name, diamonds };
  } catch (error) {
    if (error.code === 'NOT_ENOUGH_DIAMONDS') {
      throw new AppError(409, error.code, 'Столько убрать нельзя: баланс станет меньше нуля');
    }
    throw error;
  }
}

// Ответ мог потеряться, и тот же запрос пришёл снова. Второй раз алмазы не меняем.
// null: такой правки ещё не было
export async function findAdjustment(id, { requestId }) {
  const isDone = await DiamondTransaction.exists({ key: diamondKey(id, requestId) });
  return isDone ? User.findById(id).select('name diamonds') : null;
}
