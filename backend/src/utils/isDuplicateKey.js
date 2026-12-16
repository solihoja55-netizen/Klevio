// Код ошибки MongoDB: нарушен уникальный индекс
const DUPLICATE_KEY = 11000;

// Пример: isDuplicateKey(error, 'email') — такой email уже есть в базе
export function isDuplicateKey(error, field) {
  return error.code === DUPLICATE_KEY && Boolean(error.keyPattern?.[field]);
}
