import { Purchase } from '../models/Purchase.js';
import { ShopItem } from '../models/ShopItem.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { changeDiamonds } from './diamondService.js';

const RECENT_PURCHASES = 10;

function itemNotFound() {
  return new AppError(404, 'ITEM_NOT_FOUND', 'Товар не найден');
}

function invalidField(field, message) {
  return new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
    { field, message, code: 'WRONG_VALUE' },
  ]);
}

// Дешёвые первыми
async function findItems(filter, fields, { page, limit }) {
  const [items, total] = await Promise.all([
    ShopItem.find(filter)
      .select(fields)
      .sort({ price: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ShopItem.countDocuments(filter),
  ]);
  return { items, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Витрина: только товары, которые можно купить
export async function listActiveItems({ type, ...query }) {
  return findItems({ isActive: true, ...(type && { type }) }, 'type name image price', query);
}

// Для админа: все товары и число продаж
export async function listAllItems({ type, ...query }) {
  return findItems(type ? { type } : {}, '', query);
}

export async function getItem(id) {
  const item = await ShopItem.findById(id);
  if (!item) {
    throw itemNotFound();
  }
  return item;
}

// Код оформления начинается с типа: рамке подходит frame-gold, но не badge-star
function checkImage({ type, image }) {
  if (!image.startsWith('https://') && !image.startsWith(`${type}-`)) {
    throw invalidField('image', `Код оформления должен начинаться с ${type}-`);
  }
}

export async function createItem(data) {
  checkImage(data);
  return ShopItem.create(data);
}

export async function updateItem(id, data) {
  const item = await getItem(id);
  item.set(data);

  // Иначе купленная и надетая рамка вдруг стала бы значком
  if (item.isModified('type') && item.soldCount > 0) {
    throw new AppError(409, 'ITEM_SOLD', 'Товар уже купили, изменить его тип нельзя');
  }
  checkImage(item);
  return item.save();
}

export async function deleteItem(id) {
  const item = await getItem(id);
  if (item.soldCount > 0) {
    throw new AppError(409, 'ITEM_SOLD', 'Товар уже купили, удалить его нельзя. Его можно выключить');
  }
  await item.deleteOne();
  return item;
}

// Счётчик, покупка и списание алмазов сохраняются вместе или не сохраняются совсем
export async function buyItem(userId, itemId) {
  try {
    return await runInTransaction(async (session) => {
      // Заодно меняем сам товар: если админ в этот момент удаляет его или меняет цену,
      // база увидит конфликт, и одна из транзакций выполнится заново
      const item = await ShopItem.findOneAndUpdate(
        { _id: itemId, isActive: true },
        { $inc: { soldCount: 1 } },
        { returnDocument: 'after' },
      );
      if (!item) {
        throw itemNotFound();
      }

      const { price } = item; // цена только из базы
      await Purchase.create({ userId, itemId, price });
      const diamonds = await changeDiamonds(
        {
          userId,
          amount: -price,
          reason: 'purchase',
          sourceId: item._id,
          key: `purchase:${userId}:${itemId}`,
        },
        session,
      );
      return { itemId: item._id, price, diamonds };
    });
  } catch (error) {
    if (isDuplicateKey(error, 'itemId') || isDuplicateKey(error, 'key')) {
      throw new AppError(409, 'ALREADY_OWNED', 'Этот товар у вас уже есть');
    }
    throw error;
  }
}

// Последние покупки всех учеников, для админа
export async function listRecentPurchases() {
  const purchases = await Purchase.find()
    .sort({ createdAt: -1, _id: -1 })
    .limit(RECENT_PURCHASES)
    .populate('userId', 'name hero')
    .populate('itemId', 'name');

  return purchases.map(({ _id, userId: user, itemId: item, price, createdAt }) => ({
    _id,
    user,
    item,
    price,
    createdAt,
  }));
}

// Мои покупки, новые первыми. Выключенные товары здесь тоже есть
export async function listPurchases(userId) {
  const purchases = await Purchase.find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .populate('itemId', 'type name image');

  return purchases.map(({ itemId: item, price, createdAt }) => ({ item, price, createdAt }));
}
