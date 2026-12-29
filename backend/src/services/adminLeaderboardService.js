import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';

const TOP_SIZE = 50;

// Первые 50 учеников по заработанным алмазам.
// Без country — весь мир, без region — вся страна
export async function getAdminLeaderboard({ country, region }) {
  const users = await User.find({
    role: 'user',
    ...(country && { country }),
    ...(region && { region }),
    'diamonds.earned': mongoose.trusted({ $gt: 0 }),
  })
    .sort({ 'diamonds.earned': -1, _id: 1 })
    .limit(TOP_SIZE)
    .populate(EQUIPPED_ITEMS);

  // При равных алмазах место одинаковое, как и в топе у учеников
  let place = 0;
  return users.map((user, index) => {
    const { earned } = user.diamonds;
    if (index === 0 || earned < users[index - 1].diamonds.earned) {
      place = index + 1;
    }
    const { _id, name, hero, equipped } = user;
    return { _id, name, hero, equipped, country: user.country, region: user.region, earned, place };
  });
}
