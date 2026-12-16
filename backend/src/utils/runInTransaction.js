import mongoose from 'mongoose';

// Все изменения внутри work сохраняются вместе или не сохраняются совсем.
// Mongoose сам передаёт session каждому запросу внутри work (настройка в config/db.js).
// При временных ошибках базы work выполняется заново, поэтому внутри должны быть
// только действия с базой, и по очереди: Promise.all в транзакции нельзя
export async function runInTransaction(work) {
  return mongoose.connection.transaction(work);
}
