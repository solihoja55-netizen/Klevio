import { AppError } from '../utils/AppError.js';

// Принимает схему Zod и возвращает middleware, который проверяет req.body
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', details));
    }

    // Дальше идут только проверенные и очищенные данные
    req.body = result.data;
    next();
  };
}
