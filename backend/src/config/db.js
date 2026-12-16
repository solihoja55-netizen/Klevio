import mongoose from 'mongoose';
import { env } from './env.js';

// Не даём подставить в фильтр операторы MongoDB, например { email: { $ne: null } }
mongoose.set('sanitizeFilter', true);

// Запросы внутри runInTransaction сами попадают в транзакцию, session передавать не нужно
mongoose.set('transactionAsyncLocalStorage', true);

export async function connectDB() {
  // Если база недоступна, ждём 10 секунд, а не 30 по умолчанию
  await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 10000 });
}

// Ошибки, которые не пройдут сами: неверный логин, пароль или формат строки подключения.
// 18 — ответ обычной MongoDB, 8000 — ответ Atlas
export function isPermanentDbError(error) {
  return (
    error.code === 18 ||
    (error.code === 8000 && /auth/i.test(error.message)) ||
    error.name === 'MongoParseError'
  );
}
