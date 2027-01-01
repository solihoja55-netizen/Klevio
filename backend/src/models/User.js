import mongoose from 'mongoose';
import { LEAGUES } from '../config/leagues.js';
import { ITEM_TYPES } from './ShopItem.js';

const { Schema } = mongoose;

// Герои, по одному на раздел каталога. Сами рисунки лежат на фронтенде
export const HEROES = [
  'book', // книга
  'calc', // калькулятор
  'queen', // ферзь
  'robot', // робот
  'flask', // колба
  'atom', // атом
  'bulb', // лампочка
  'globe', // глобус
  'pig', // копилка
  'paint', // палитра
];

// Блокировка. Действует ли она сейчас, решает utils/block.js
const blockSchema = new Schema(
  {
    reason: { type: String, required: true },
    until: { type: Date, default: null }, // null — навсегда
    at: { type: Date, required: true },
    by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { _id: false },
);

// Серия дней. Меняет её только streakService, правила лежат в utils/streak.js.
// Дни — даты по часам ученика, например 2026-12-18
const streakSchema = new Schema(
  {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    startedDay: { type: String, default: null }, // первый день этой серии
    lastDay: { type: String, default: null }, // последний засчитанный день
    coveredDay: { type: String, default: null }, // последний день, который засчитан или спасён заморозкой
    freezes: { type: Number, default: 0, min: 0 }, // заморозки в запасе
    // Отметки за последние дни, для карточки серии
    days: { type: [String], default: [] },
    frozenDays: { type: [String], default: [] },
    timeZone: { type: String, default: 'UTC' }, // последний пояс, который прислал браузер
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique создаёт в базе индекс, который запрещает одинаковые email
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false — поле не приходит в обычных запросах к базе
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null }, // когда сбросили пароль
    // С какого времени почта не подтверждена. null — подтверждена.
    // У старых учеников поля нет, поэтому они считаются подтверждёнными
    emailUnconfirmedSince: { type: Date, default: null },
    role: { type: String, enum: ['user', 'admin', 'superAdmin'], default: 'user' },

    country: { type: String, default: null }, // код ISO, например UZ
    region: { type: String, default: null }, // код из utils/locations.js
    avatar: { type: String, default: null },
    hero: { type: String, enum: HEROES, default: 'book' },

    diamonds: {
      balance: { type: Number, default: 0, min: 0 }, // можно потратить в магазине
      earned: { type: Number, default: 0, min: 0 }, // всего заработано, для рейтинга
    },

    favorites: [{ type: Schema.Types.ObjectId, ref: 'Course' }],

    favoriteLessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],

    // Надетые предметы из магазина: по одному месту на каждый тип товара
    equipped: Object.fromEntries(
      ITEM_TYPES.map((type) => [
        type,
        { type: Schema.Types.ObjectId, ref: 'ShopItem', default: null },
      ]),
    ),

    // У тех, кто зарегистрировался раньше, поля в базе нет: серия начнётся с 0
    streak: { type: streakSchema, default: () => ({}) },

    block: { type: blockSchema, default: null },

    // С какого времени за достижения дают алмазы. null — ученик был на сайте до их появления
    // и ещё не проверен: первая проверка выдаст старые заслуги без алмазов
    achievementsSince: { type: Date, default: null },
    // Сколько задач решено в «Ещё задачи» за всё время: сами ответы база хранит только 7 дней.
    // null — ещё не считали
    solvedTasks: { type: Number, default: null },

    // Недельная лига, ключ из config/leagues.js. Меняет её только leagueService по итогам недели
    league: { type: String, default: LEAGUES[0].key },
    isLeagueHidden: { type: Boolean, default: false }, // ученик не участвует в лигах

    lastSeenAt: { type: Date, default: null }, // последний сигнал с сайта, ставит activityService

    theme: { type: String, enum: ['light', 'dark'], default: 'light' },

    language: { type: String, default: null }, // язык интерфейса, например uz. null — не выбирали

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
        delete json.passwordChangedAt;
        // Это видят только админы, через adminUserService
        delete json.block;
        delete json.lastSeenAt;
        delete json.achievementsSince;
        delete json.solvedTasks;
        delete json.league; // итоги недели могли ещё не подвести, лигу отдаёт leagueService
        delete json.streak; // пропущенные дни здесь не учтены, серию отдаёт streakService
        return json;
      },
    },
  },
);

// Для топа: весь мир, страна, область
userSchema.index({ role: 1, 'diamonds.earned': -1, _id: 1 });
userSchema.index({ country: 1, region: 1, 'diamonds.earned': -1 });

export const User = mongoose.model('User', userSchema);
