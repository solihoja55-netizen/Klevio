import { z } from 'zod';
import { ITEM_TYPES } from '../models/ShopItem.js';
import { httpsUrl, makeUpdateSchema, NOT_JSON, objectId, pagination } from './commonValidator.js';

const type = z.enum(ITEM_TYPES, `type: ${ITEM_TYPES.join(', ')}`);

const designCode = z
  .string()
  .max(50)
  .regex(new RegExp(`^(${ITEM_TYPES.join('|')})(-[a-z0-9]+)+$`));

export const createShopItemSchema = z.object(
  {
    type,
    name: z
      .string('Укажите название')
      .trim()
      .min(2, 'Название не короче 2 символов')
      .max(60, 'Название не длиннее 60 символов'),
    image: z.union([httpsUrl, designCode], 'Укажите ссылку https:// или код, например frame-gold'),
    price: z
      .int('Укажите цену целым числом')
      .min(1, 'Цена не меньше 1')
      .max(10000, 'Цена не больше 10000'),
    isActive: z.boolean('isActive: true или false').optional(),
  },
  NOT_JSON,
);

export const updateShopItemSchema = makeUpdateSchema(createShopItemSchema);

export const shopQuerySchema = z.object({ type: type.optional(), ...pagination });

// null снимает предмет
export const equipmentSchema = makeUpdateSchema(
  z.object(
    Object.fromEntries(ITEM_TYPES.map((itemType) => [itemType, objectId.nullable()])),
    NOT_JSON,
  ),
);
