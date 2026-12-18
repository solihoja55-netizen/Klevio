import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { hasRegions } from '../utils/locations.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

// Кого показывать в топе. Страну и область берём из профиля самого пользователя
function buildFilter(scope, user) {
  // admin и superAdmin в топ не входят, с 0 алмазов тоже
  const filter = { role: 'user', 'diamonds.earned': mongoose.trusted({ $gt: 0 }) };
  if (scope === 'world') {
    return filter;
  }

  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Войдите в аккаунт');
  }
  if (!user.country) {
    throw new AppError(400, 'COUNTRY_REQUIRED', 'Укажите страну в профиле');
  }
  if (scope === 'country') {
    return { ...filter, country: user.country };
  }

  if (!hasRegions(user.country)) {
    throw new AppError(400, 'NO_REGIONS', 'Для вашей страны топа по областям пока нет');
  }
  if (!user.region) {
    throw new AppError(400, 'REGION_REQUIRED', 'Укажите область в профиле');
  }
  return { ...filter, country: user.country, region: user.region };
}

// Место — сколько человек заработали больше, плюс один. При равных алмазах оно одинаковое
async function getPlace(filter, earned) {
  const ahead = await User.countDocuments({
    ...filter,
    'diamonds.earned': mongoose.trusted({ $gt: earned }),
  });
  return ahead + 1;
}

export async function getLeaderboard({ scope, page, limit }, user) {
  const filter = buildFilter(scope, user);
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    // Только то, что можно показывать всем: email здесь быть не должно
    User.find(filter)
      .select('name avatar hero country region diamonds.earned equipped')
      .populate(EQUIPPED_ITEMS)
      .sort({ 'diamonds.earned': -1, _id: 1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  // Место первого на странице узнаём у базы: такие же алмазы могли быть на прошлой странице
  let place = users.length > 0 ? await getPlace(filter, users[0].diamonds.earned) : 0;
  const rows = users.map((item, index) => {
    if (index > 0 && item.diamonds.earned < users[index - 1].diamonds.earned) {
      place = skip + index + 1;
    }
    return {
      _id: item._id,
      place,
      name: item.name,
      avatar: item.avatar,
      hero: item.hero,
      country: item.country,
      region: item.region,
      equipped: item.equipped,
      earned: item.diamonds.earned,
    };
  });

  return {
    rows,
    meta: { page, limit, total, pages: Math.ceil(total / limit), me: await getMyPlace(filter, user) },
  };
}

// Ближайший, кто заработал больше: его место и сколько алмазов до него. null, если впереди никого
async function getNextPlace(filter, earned) {
  const ahead = await User.findOne({
    ...filter,
    'diamonds.earned': mongoose.trusted({ $gt: earned }),
  })
    .select('diamonds.earned')
    .sort({ 'diamonds.earned': 1 });
  if (!ahead) {
    return null;
  }
  return {
    place: await getPlace(filter, ahead.diamonds.earned),
    need: ahead.diamonds.earned - earned,
  };
}

// null у гостя и админов. place: null, если алмазов ещё нет
async function getMyPlace(filter, user) {
  if (user?.role !== 'user') {
    return null;
  }
  const { earned } = user.diamonds;
  return {
    place: earned > 0 ? await getPlace(filter, earned) : null,
    earned,
    next: await getNextPlace(filter, earned),
  };
}
