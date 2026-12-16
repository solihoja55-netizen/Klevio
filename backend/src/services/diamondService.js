import mongoose from 'mongoose';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Единственное место, где меняются алмазы. Вызывать только внутри runInTransaction:
// тогда баланс и запись в истории сохранятся вместе.
// amount больше 0 — начислить, меньше 0 — потратить. Возвращает { balance, earned }
export async function changeDiamonds({ userId, amount, reason, sourceId, key }, session) {
  // Если такой key уже есть, база вернёт ошибку и вся транзакция отменится
  await DiamondTransaction.create([{ userId, amount, reason, sourceId, key }], { session });

  const user = await User.findOneAndUpdate(
    // При трате алмазов должно хватать, поэтому баланс не станет меньше 0
    { _id: userId, 'diamonds.balance': mongoose.trusted({ $gte: Math.max(0, -amount) }) },
    {
      $inc: {
        'diamonds.balance': amount,
        // earned только растёт: трата его не меняет
        'diamonds.earned': Math.max(0, amount),
      },
    },
    { session, returnDocument: 'after' },
  );

  if (!user) {
    throw new AppError(409, 'NOT_ENOUGH_DIAMONDS', 'Не хватает алмазов');
  }
  return { balance: user.diamonds.balance, earned: user.diamonds.earned };
}
