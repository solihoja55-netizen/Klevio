import mongoose from 'mongoose';
import { DiamondTransaction } from '../models/DiamondTransaction.js';
import { ShopItem } from '../models/ShopItem.js';
import { TestAttempt } from '../models/TestAttempt.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Единственное место, где меняются алмазы. Вызывать только внутри runInTransaction:
// тогда баланс и запись в истории сохранятся вместе.
// amount больше 0 — начислить, меньше 0 — потратить. Возвращает { balance, earned }
export async function changeDiamonds({ userId, amount, reason, sourceId, comment, key }, session) {
  // Если такой key уже есть, база вернёт ошибку и вся транзакция отменится
  await DiamondTransaction.create([{ userId, amount, reason, sourceId, comment, key }], { session });

  const user = await User.findOneAndUpdate(
    // При трате алмазов должно хватать, поэтому баланс не станет меньше 0
    { _id: userId, 'diamonds.balance': mongoose.trusted({ $gte: Math.max(0, -amount) }) },
    {
      $inc: {
        'diamonds.balance': amount,
        // earned только растёт: трата его не меняет. Подарок админа — не заработок, в топе он не считается
        'diamonds.earned': reason === 'admin' ? 0 : Math.max(0, amount),
      },
    },
    { session, returnDocument: 'after' },
  );

  if (!user) {
    throw new AppError(409, 'NOT_ENOUGH_DIAMONDS', 'Не хватает алмазов');
  }
  return { balance: user.diamonds.balance, earned: user.diamonds.earned };
}

// За что были алмазы: у теста это название урока, у покупки название товара,
// у правки админа её причина (поле comment). Возвращает Map: id источника → название
async function findTitles(transactions) {
  function idsOf(reason) {
    const ids = transactions.filter((item) => item.reason === reason).map((item) => item.sourceId);
    return mongoose.trusted({ $in: ids });
  }

  const [attempts, items] = await Promise.all([
    TestAttempt.find({ _id: idsOf('test') })
      .select('lessonId')
      .populate('lessonId', 'title'),
    ShopItem.find({ _id: idsOf('purchase') }).select('name'),
  ]);
  return new Map([
    ...attempts.map((attempt) => [attempt.id, attempt.lessonId?.title]),
    ...items.map((item) => [item.id, item.name]),
  ]);
}

// История алмазов ученика, новые первыми
export async function listTransactions(userId, { page, limit }) {
  const [transactions, total] = await Promise.all([
    DiamondTransaction.find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    DiamondTransaction.countDocuments({ userId }),
  ]);
  const titles = await findTitles(transactions);

  return {
    transactions: transactions.map(({ _id, amount, reason, sourceId, comment, createdAt }) => ({
      _id,
      amount,
      reason,
      title: comment ?? titles.get(String(sourceId)) ?? null,
      createdAt,
    })),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
