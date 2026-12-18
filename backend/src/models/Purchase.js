import mongoose from 'mongoose';

const { Schema } = mongoose;

const purchaseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    itemId: { type: Schema.Types.ObjectId, ref: 'ShopItem', required: true },
    price: { type: Number, required: true }, // цена в момент покупки
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Один товар покупают один раз
purchaseSchema.index({ userId: 1, itemId: 1 }, { unique: true });

// Для последних покупок в админ-панели
purchaseSchema.index({ createdAt: -1 });

export const Purchase = mongoose.model('Purchase', purchaseSchema);
