import { Purchase } from '../models/Purchase.js';
import { ITEM_TYPES, ShopItem } from '../models/ShopItem.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Для populate: вместо id надетых предметов подставить сами предметы
export const EQUIPPED_ITEMS = ITEM_TYPES.map((type) => ({
  path: `equipped.${type}`,
  select: 'type name image',
}));

// data: { frame, hat, … } (типы из ITEM_TYPES), где значение — id товара или null, чтобы снять.
// Места, которых нет в запросе, не меняются
export async function updateEquipment(userId, data) {
  const changes = {};

  for (const [type, itemId] of Object.entries(data)) {
    if (itemId) {
      await checkItem(userId, type, itemId);
    }
    changes[`equipped.${type}`] = itemId;
  }

  const user = await User.findByIdAndUpdate(userId, changes, { returnDocument: 'after' }).populate(
    EQUIPPED_ITEMS,
  );
  return user.equipped;
}

async function checkItem(userId, type, itemId) {
  if (!(await Purchase.exists({ userId, itemId }))) {
    throw new AppError(403, 'ITEM_NOT_OWNED', 'Сначала купите этот товар');
  }
  if (!(await ShopItem.exists({ _id: itemId, type }))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: type, message: 'Этот товар другого типа', code: 'WRONG_VALUE' },
    ]);
  }
}
