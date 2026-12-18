import mongoose from 'mongoose';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { User } from '../models/User.js';
import { getLocationName } from '../utils/locations.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const TOP_SIZE = 50;
const PERIOD_DAYS = { week: 7, month: 30 };

export const PERIODS = ['all', ...Object.keys(PERIOD_DAYS)];

// Первые 50 учеников за всё время, за 7 или за 30 дней.
// Без country — весь мир, без region — вся страна
export async function getAdminLeaderboard({ period, country, region }) {
  const students = { role: 'user', ...(country && { country }), ...(region && { region }) };
  const rows =
    period === 'all' ? await getAllTime(students) : await getSince(students, PERIOD_DAYS[period]);

  // При равных алмазах место одинаковое, как и в топе у учеников
  let place = 0;
  return rows.map((row, index) => {
    if (index === 0 || row.earned < rows[index - 1].earned) {
      place = index + 1;
    }
    return { ...row, place };
  });
}

function toRow({ _id, name, hero, equipped, country, region }, earned) {
  return { _id, name, hero, equipped, location: getLocationName(country, region), earned };
}

async function getAllTime(students) {
  const users = await User.find({
    ...students,
    'diamonds.earned': mongoose.trusted({ $gt: 0 }),
  })
    .sort({ 'diamonds.earned': -1, _id: 1 })
    .limit(TOP_SIZE)
    .populate(EQUIPPED_ITEMS);
  return users.map((user) => toRow(user, user.diamonds.earned));
}

// Складываем награды из истории. Покупки и правки админа заработком не считаются
async function getSince(students, days) {
  const ids = await User.distinct('_id', students);
  const sums = await DiamondTransaction.aggregate([
    {
      $match: {
        userId: { $in: ids },
        createdAt: { $gte: new Date(Date.now() - days * DAY_MS) },
        amount: { $gt: 0 },
        reason: { $ne: 'admin' },
      },
    },
    { $group: { _id: '$userId', earned: { $sum: '$amount' } } },
    { $sort: { earned: -1, _id: 1 } },
    { $limit: TOP_SIZE },
  ]);

  const users = await User.find({
    _id: mongoose.trusted({ $in: sums.map(({ _id }) => _id) }),
  }).populate(EQUIPPED_ITEMS);
  const byId = new Map(users.map((user) => [user.id, user]));
  return sums.flatMap(({ _id, earned }) => {
    const user = byId.get(String(_id));
    return user ? [toRow(user, earned)] : [];
  });
}
