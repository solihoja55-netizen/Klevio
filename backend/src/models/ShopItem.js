import mongoose from 'mongoose';

const { Schema } = mongoose;

export const ITEM_TYPES = ['frame', 'background', 'badge', 'hat', 'eyes', 'neck'];

const shopItemSchema = new Schema(
  {
    type: { type: String, enum: ITEM_TYPES, required: true },
    name: { type: String, required: true },
    // Ссылка https на картинку или код оформления, например frame-gold
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true }, // выключенный товар купить нельзя
    soldCount: { type: Number, default: 0 }, // сколько раз купили, меняет только покупка
  },
  { toJSON: { versionKey: false } },
);

export const ShopItem = mongoose.model('ShopItem', shopItemSchema);
