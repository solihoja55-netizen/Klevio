// Ожидаемая ошибка, о которой можно рассказать клиенту.
// Пример: throw new AppError(404, 'COURSE_NOT_FOUND', 'Курс не найден')
export class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
