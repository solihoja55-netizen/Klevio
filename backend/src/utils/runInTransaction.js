import mongoose from 'mongoose';

// Все изменения внутри work сохраняются вместе или не сохраняются совсем.
// withTransaction сам повторяет work при временных ошибках базы,
// поэтому внутри work должны быть только действия с базой, и каждое с { session }
export async function runInTransaction(work) {
  return mongoose.connection.withSession((session) =>
    session.withTransaction(() => work(session)),
  );
}
