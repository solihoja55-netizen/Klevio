import { AppError } from '../utils/AppError.js';

// Сюда запрос доходит, только если ни один маршрут не подошёл
export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Адрес не найден', { method: req.method, path: req.path }));
}
