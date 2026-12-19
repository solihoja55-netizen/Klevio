import { AppError } from '../utils/AppError.js';

// Коды для слишком маленьких и слишком больших значений. Для строки это длина
const SIZE_CODES = {
  too_small: { string: 'TOO_SHORT', array: 'TOO_FEW', number: 'TOO_SMALL', int: 'TOO_SMALL' },
  too_big: { string: 'TOO_LONG', array: 'TOO_MANY', number: 'TOO_BIG', int: 'TOO_BIG' },
};
const FORMAT_CODES = { email: 'WRONG_EMAIL', url: 'WRONG_URL' };

// Ошибка Zod → код и число для него. По коду фронтенд показывает текст на языке страницы
function toCode(issue) {
  if (issue.params?.code) {
    return { code: issue.params.code };
  }
  const isEmpty = issue.code === 'too_small' && issue.origin === 'string' && issue.minimum === 1;
  if (isEmpty) {
    return { code: 'REQUIRED' };
  }
  const sizeCode = SIZE_CODES[issue.code]?.[issue.origin];
  if (sizeCode) {
    return { code: sizeCode, limit: issue.minimum ?? issue.maximum };
  }
  return { code: FORMAT_CODES[issue.format] ?? 'WRONG_VALUE' };
}

// Проверяет данные схемой Zod. Возвращает очищенные данные или бросает ошибку 400
function parse(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
      ...toCode(issue),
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
