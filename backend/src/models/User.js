import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique создаёт в базе индекс, который запрещает одинаковые email
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false — поле не приходит в обычных запросах к базе
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin', 'superAdmin'], default: 'user' },

    country: { type: String, default: null }, // код ISO, например UZ
    region: { type: String, default: null }, // код из utils/locations.js
    avatar: { type: String, default: null },

    diamonds: {
      balance: { type: Number, default: 0, min: 0 }, // можно потратить в магазине
      earned: { type: Number, default: 0, min: 0 }, // всего заработано, для рейтинга
    },

    favorites: [{ type: Schema.Types.ObjectId, ref: 'Course' }],

    // Надетые предметы из магазина
    equipped: {
      frame: { type: Schema.Types.ObjectId, ref: 'ShopItem', default: null },
      background: { type: Schema.Types.ObjectId, ref: 'ShopItem', default: null },
      badge: { type: Schema.Types.ObjectId, ref: 'ShopItem', default: null },
    },

    theme: { type: String, enum: ['light', 'dark'], default: 'light' },

    // sparse: уникальность проверяется только у тех, кто привязал Telegram.
    // Поэтому здесь нет default: null
    telegramId: { type: String, unique: true, sparse: true },
  },
  {
    timestamps: true, // createdAt и updatedAt
    toJSON: {
      versionKey: false, // служебное поле __v клиенту не нужно
      // select: false не действует на только что созданный документ,
      // поэтому убираем хеш ещё и при превращении в JSON
      transform(doc, json) {
        delete json.passwordHash;
        return json;
      },
    },
  },
);

// Для топа: весь мир, страна, область
userSchema.index({ role: 1, 'diamonds.earned': -1, _id: 1 });
userSchema.index({ country: 1, region: 1, 'diamonds.earned': -1 });

export const User = mongoose.model('User', userSchema);
