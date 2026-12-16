import { AppError } from '../utils/AppError.js';

// Ошибки, которые создаёт express.json(), переводим в наш формат
function fromBodyParser(error) {
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'Некорректный JSON в теле запроса');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'BODY_TOO_LARGE', 'Слишком большой запрос');
  }
  return null;
}

// Express узнаёт обработчик ошибок по четырём параметрам, поэтому next нужен всегда
export function errorHandler(error, req, res, next) {
  // Ответ уже начал отправляться, изменить его нельзя
  if (res.headersSent) {
    return next(error);
  }

  let appError = error instanceof AppError ? error : fromBodyParser(error);

  if (!appError) {
    // Неожиданная ошибка: подробности видим только мы, в логах сервера
    console.error(error);
    appError = new AppError(500, 'INTERNAL_ERROR', 'Внутренняя ошибка сервера');
  }

  const { status, code, message, details } = appError;
  res.status(status).json({ error: { code, message, details } });
}
