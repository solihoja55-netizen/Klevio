import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { isRegionOf } from '../utils/locations.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

// Область должна быть из выбранной страны
export function checkRegion(country, region) {
  if (region && !isRegionOf(country, region)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'region', message: 'В этой стране нет такой области' },
    ]);
  }
}

export async function updateProfile(user, data) {
  const changes = { ...data };
  const country = data.country === undefined ? user.country : data.country;

  // Страна другая, а новую область не указали: старая уже не подходит
  if (country !== user.country && data.region === undefined) {
    changes.region = null;
  }

  checkRegion(country, data.region);

  // Страна в фильтре: если её успел сменить другой запрос,
  // область могла бы оказаться от чужой страны
  const updated = await User.findOneAndUpdate({ _id: user._id, country: user.country }, changes, {
    returnDocument: 'after',
  }).populate(EQUIPPED_ITEMS);
  if (!updated) {
    throw new AppError(409, 'PROFILE_CHANGED', 'Профиль уже изменился, обновите страницу');
  }
  return updated;
}

// Список для superAdmin
export async function listUsers({ search, role, page, limit }) {
  const filter = {};
  if (role) {
    filter.role = role;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role avatar country region diamonds createdAt')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Возвращает пользователя и его прежнюю роль, она нужна для журнала
export async function changeRole(id, role) {
  const user = await User.findById(id).select('name email role');
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  }
  if (user.role === role) {
    throw new AppError(409, 'ROLE_NOT_CHANGED', 'У пользователя уже эта роль');
  }

  // Условие стоит в самом запросе, поэтому роль superAdmin снять нельзя никак
  const updated = await User.findOneAndUpdate(
    { _id: id, role: mongoose.trusted({ $ne: 'superAdmin' }) },
    { role },
    { returnDocument: 'after' },
  ).select('name email role');
  if (!updated) {
    throw new AppError(403, 'SUPER_ADMIN_PROTECTED', 'Роль superAdmin изменить нельзя');
  }

  return { _id: updated._id, name: updated.name, email: updated.email, role, oldRole: user.role };
}
