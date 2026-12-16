import { AppError } from '../utils/AppError.js';

// Проверяет данные схемой Zod. Возвращает очищенные данные или бросает ошибку 400
function parse(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', details);
  }

  return result.data;
}

// Тело запроса. Дальше идут только проверенные и очищенные данные
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = parse(schema, req.body);
    next();
  };
}

// Части адреса, например id в /courses/:id
export function validateParams(schema) {
  return (req, res, next) => {
    req.params = parse(schema, req.params);
    next();
  };
}

// Параметры после знака вопроса, например ?page=2
export function validateQuery(schema) {
  return (req, res, next) => {
    // В Express 5 req.query нельзя перезаписать, поэтому кладём результат рядом
    req.validQuery = parse(schema, req.query);
    next();
  };
}
